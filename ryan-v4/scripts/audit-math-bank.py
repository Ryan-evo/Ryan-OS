#!/usr/bin/env python3
"""Read a private V3 bank and emit a local inventory and resumable review queue."""
import argparse
from collections import Counter, defaultdict
import hashlib
import json
import os
from pathlib import Path
import tempfile


def read(path):
    raw = path.read_bytes()
    return json.loads(raw), hashlib.sha256(raw).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(rows, key):
    result = {row[key]: row for row in rows}
    require(len(result) == len(rows), f'Duplicate {key}')
    return result


def check_graph(graph):
    stages = graph['stages']
    require([stage['order'] for stage in stages] == list(range(1, 7)), 'Invalid stage order')
    chapters = [chapter for stage in stages for chapter in stage['chapters']]
    require([int(chapter['official_chapter_number']) for chapter in chapters] ==
            [1, 2, 3, 4, 5, 6, 7, 10, 11, 8, 9], 'Invalid chapters or chapter order')
    clauses = unique([clause for chapter in chapters for clause in chapter['source_clauses']], 'id')
    topics = unique([topic for chapter in chapters for topic in chapter['topics']], 'id')
    unique(stages + chapters + list(clauses.values()) + list(topics.values()), 'id')
    for stage in stages:
        child_count = 0
        for chapter in stage['chapters']:
            chapter_clauses = unique(chapter['source_clauses'], 'id')
            chapter_topics = unique(chapter['topics'], 'id')
            require(chapter['parent_id'] == stage['id'], f'Invalid chapter parent: {chapter["id"]}')
            require({topic['source_clause_id'] for topic in chapter['topics']} == set(chapter_clauses),
                    f'Uncovered or invalid source clause: {chapter["id"]}')
            for topic in chapter['topics']:
                parent = topic['parent_id']
                visited = {topic['id']}
                while parent != chapter['id']:
                    require(parent in chapter_topics and parent not in visited, f'Invalid topic parent: {topic["id"]}')
                    visited.add(parent)
                    ancestor = chapter_topics[parent]
                    require(ancestor['source_clause_id'] == topic['source_clause_id'], f'Mismatched parent clause: {topic["id"]}')
                    parent = ancestor['parent_id']
                require(topic['source_text'] == chapter_clauses[topic['source_clause_id']]['text'],
                        f'Source clause text mismatch: {topic["id"]}')
            require(chapter['topic_count'] == len(chapter['topics']), f'Invalid topic count: {chapter["id"]}')
            child_count += len(chapter['topics'])
        require(stage['topic_count'] == child_count, f'Invalid topic count: {stage["id"]}')
    edges = graph['knowledge_graph']['edges']
    for edge in edges:
        require(edge['from_topic_id'] in topics and edge['to_topic_id'] in topics, 'Invalid graph edge')
    metrics = dict(stage_count=len(stages), chapter_count=len(chapters), official_source_clause_count=len(clauses),
                   topic_count=len(topics), relationship_count=len(edges))
    require(graph['statistics'] == metrics, 'Graph totals do not match the graph')
    return topics, metrics


def check_decisions(ledger, bank_sha, question_ids, topics):
    require(ledger['bank_sha256'] == bank_sha, 'Decision ledger belongs to a different bank version')
    decisions = unique(ledger['decisions'], 'id')
    for key, decision in decisions.items():
        require(key in question_ids, f'Unknown question ID: {key}')
        status = decision['status']
        require(status in ('in_scope', 'out_of_scope', 'needs_review'), f'Invalid status: {key}')
        require(decision['reason'].strip(), f'Missing review evidence: {key}')
        require(decision['confidence'] in ('high', 'medium', 'low'), f'Invalid confidence: {key}')
        require(decision['human_review'] in ('pending', 'verified'), f'Invalid human-review status: {key}')
        primary = decision['primary_topic_id']
        auxiliary = decision['auxiliary_topic_ids']
        require(len(auxiliary) == len(set(auxiliary)) and set(auxiliary) <= topics.keys() and primary not in auxiliary,
                f'Invalid auxiliary topics: {key}')
        if status == 'in_scope':
            require(primary in topics, f'Missing or invalid primary topic: {key}')
        else:
            require(primary is None and not auxiliary, f'Unconfirmed scope has assigned topics: {key}')
        earlier_parts = set()
        for number, part in enumerate(decision.get('parts', []), 1):
            require(part['id'] == f'{key}#{number}', f'Invalid subquestion ID: {key}')
            require(set(part['depends_on']) <= earlier_parts, f'Invalid subquestion dependency: {part["id"]}')
            require(part['reason'].strip(), f'Missing subquestion evidence: {part["id"]}')
            require(part['status'] in ('in_scope', 'out_of_scope', 'needs_review'), f'Invalid subquestion status: {part["id"]}')
            require(part['primary_topic_id'] in topics if part['status'] == 'in_scope' else part['primary_topic_id'] is None,
                    f'Invalid subquestion topic: {part["id"]}')
            earlier_parts.add(part['id'])
    return decisions


def decision_mapping(decision):
    return (
        decision['status'], decision['primary_topic_id'],
        frozenset(decision['auxiliary_topic_ids']),
        tuple((part['id'], part['status'], part['primary_topic_id'], frozenset(part['depends_on']))
              for part in decision.get('parts', [])),
    )


def merge_ledgers(paths, bank, bank_sha, graph):
    topics, _ = check_graph(graph)
    question_ids = {row['id'] for row in bank['module_data']['core']['questions']
                    if row['subject'] == '高等数学'}
    candidates = defaultdict(list)
    for path in paths:
        ledger, file_sha = read(path)
        try:
            decisions = check_decisions(ledger, bank_sha, question_ids, topics)
        except (KeyError, TypeError, ValueError, AttributeError) as error:
            raise ValueError(f'{path}: {error}') from error
        for key, decision in decisions.items():
            candidates[key].append({'file': path.name, 'sha256': file_sha, 'decision': decision})

    merged = {'bank_sha256': bank_sha, 'decisions': []}
    evidence = {'duplicates': {}, 'conflicts': {}}
    for key, entries in candidates.items():
        mappings = {decision_mapping(entry['decision']) for entry in entries}
        if len(mappings) > 1:
            evidence['conflicts'][key] = entries
            continue
        if len(entries) > 1:
            evidence['duplicates'][key] = entries
        best = next((entry for entry in entries if entry['decision']['human_review'] == 'verified'), entries[0])
        merged['decisions'].append(best['decision'])
    return merged, evidence


def inventory(bank, index, bank_sha, index_sha, ledger, graph):
    modules = bank['module_data']
    topics, graph_metrics = check_graph(graph)
    parents = {topic['parent_id'] for topic in topics.values()}
    core = modules['core']
    question_rows = {key: row for key, row in unique(core['questions'], 'id').items() if row['subject'] == '高等数学'}
    index_rows = unique([row for row in index['records'] if row['module'] == 'math'], 'global_id')
    require(question_rows.keys() == index_rows.keys(), 'Bank and index math IDs differ')
    require(len(question_rows) == bank['counts_by_module']['math']['records'] ==
            index['counts_by_module']['math']['records'], 'Declared math count mismatch')
    decisions = check_decisions(ledger, bank_sha, question_rows.keys(), topics)
    sources = defaultdict(Counter)
    index_scope = defaultdict(Counter)
    review_scope = defaultdict(Counter)
    primary_counts = Counter()
    auxiliary_counts = Counter()
    reviewed_parts = Counter(part['status'] for decision in decisions.values() for part in decision.get('parts', []))
    pending = []
    for key, question in question_rows.items():
        entry = index_rows[key]
        source = question['source_bank']
        require(entry['entity_type'] == 'question' and source == entry['source_bank'], f'Mismatched index: {key}')
        require(entry['source_pages'] == question['original_pages'], f'Source locator mismatch: {key}')
        require(not any(entry[flag] for flag in ('release_ready', 'formal_training_enabled', 'auto_grading_enabled',
                                                  'public_distribution_allowed')), f'Unexpected source gates: {key}')
        assets = question['source_asset_refs']
        has_stem = bool(question['stem_text'].strip())
        counters = sources[source]
        counters.update({'records': 1, 'nonempty_transcribed_stems': has_stem,
                         'has_question_image_reference': bool(assets['question']),
                         'has_solution_image_reference': bool(assets['solution']),
                         'requires_question_figure': question['requires_question_figure'],
                         'reference_answers': entry['has_reference_answer'], 'solutions': bool(question['solution'].strip()),
                         'records_with_duplicate_links': bool(question['duplicate_ids'])})
        index_scope[source][entry['knowledge_points']['scope_status']] += 1
        decision = decisions.get(key)
        if decision is None:
            review_scope[source]['unreviewed'] += 1
            pending.append(key)
            continue
        review_scope[source][decision['status']] += 1
        require(decision['status'] != 'in_scope' or has_stem, f'In-scope question lacks a stem: {key}')
        if decision['status'] == 'in_scope':
            primary_counts[decision['primary_topic_id']] += 1
            auxiliary_counts.update(decision['auxiliary_topic_ids'])
        if decision['status'] == 'needs_review':
            pending.append(key)
    require(sum(primary_counts.values()) == sum(c['in_scope'] for c in review_scope.values()), 'Primary totals mismatch')
    require(len(pending) == len(question_rows) - sum(d['status'] != 'needs_review' for d in decisions.values()),
            'Queue totals mismatch')
    return {'bank_sha256': bank_sha, 'index_sha256': index_sha, 'bank_version': bank['version'],
            'graph_transcription': graph['source'], 'graph': graph_metrics,
            'leaf_topic_count': len(topics.keys() - parents), 'sources': sources,
            'historical_index_scope': index_scope, 'semantic_review_scope': review_scope,
            'primary_topic_counts': primary_counts, 'auxiliary_topic_counts': auxiliary_counts,
            'reviewed_parts_by_scope': reviewed_parts, 'pending_ids': pending}


def save_report(path, report):
    temporary = tempfile.NamedTemporaryFile(dir=path.parent, mode='w', encoding='utf-8', delete=False)
    scratch = Path(temporary.name)
    try:
        with temporary:
            json.dump(report, temporary, ensure_ascii=False, indent=2)
            temporary.write('\n')
        os.link(scratch, path)
    finally:
        scratch.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--bank', type=Path, required=True)
    parser.add_argument('--index', type=Path, required=True)
    parser.add_argument('--ledger', type=Path, action='append', default=[],
                        help='Private checkpoint or classification batch; repeat to merge')
    parser.add_argument('--graph', type=Path, help='Validate a refined private graph using stable topic IDs')
    parser.add_argument('--report', type=Path, required=True, help='New local file for private output')
    parser.add_argument('--merged-ledger', type=Path, help='Write validated private decisions to a new local file')
    args = parser.parse_args()
    require(not args.report.exists(), 'Choose a new report path')
    if args.merged_ledger:
        require(args.merged_ledger.resolve() != args.report.resolve() and not args.merged_ledger.exists(),
                'Choose a distinct new merged ledger path')
    bank, bank_sha = read(args.bank)
    index, index_sha = read(args.index)
    graph = read(args.graph)[0] if args.graph else bank['module_data']['math_graph']
    if len(args.ledger) == 1:
        ledger = read(args.ledger[0])[0]
    else:
        ledger, evidence = merge_ledgers(args.ledger, bank, bank_sha, graph)
    report = inventory(bank, index, bank_sha, index_sha, ledger, graph)
    if len(args.ledger) > 1:
        report['batch_merge'] = evidence
    if args.merged_ledger:
        save_report(args.merged_ledger, ledger)
    save_report(args.report, report)


if __name__ == '__main__':
    main()

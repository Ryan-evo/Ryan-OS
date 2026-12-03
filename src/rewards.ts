import {addDays,dateOf,lastGrade,pointKey,type State} from './domain.ts'
const tiers=[
  {name:'初来小屋',min:0,perk:'小狗陪读'},
  {name:'书桌熟客',min:45,perk:'暖色围巾'},
  {name:'安静练习家',min:120,perk:'薄荷抱枕'},
  {name:'回炉能手',min:260,perk:'金色星星'},
  {name:'考点收藏家',min:450,perk:'月亮台灯'},
  {name:'备考伙伴',min:750,perk:'常亮的小屋'},
]
export function rewardStats(state:State,today=dateOf(),includeEnglish=false){
  const submissions=new Set<string>(), days=new Set<string>(), completePlans=new Set<string>()
  const completedByPlan=new Map<string,Set<string>>()
  for(const attempt of Object.values(state.attempts)){
    if(attempt.demo||(!includeEnglish && attempt.question.subject==='英语'))continue
    const date=dateOf(attempt.submittedAt)
    days.add(date)
    submissions.add(date+'|'+attempt.question.id)
    if(attempt.planId===date){
      const items=completedByPlan.get(date)??new Set<string>()
      items.add(attempt.question.id)
      completedByPlan.set(date,items)
    }
  }
  for(const [date,done] of completedByPlan){
    const plan=state.plans[date]
    if(plan&&(plan.metGoal||plan.entries.length&&plan.entries.every(x=>!x.questionId||done.has(x.questionId))))completePlans.add(date)
  }
  const corrections=new Set<string>(), mastery=new Set<string>()
  for(const review of Object.values(state.reviews)){
    if(review.demo||(!includeEnglish && review.subject==='英语'))continue
    if(review.correctedAt||review.archive.length)corrections.add(review.id)
    for(const id of new Set([review.evidenceId,...(review.evidenceIds??[])])){
      const attempt=id?state.attempts[id]:undefined
      if(attempt&&!attempt.demo&&!attempt.peeked&&lastGrade(attempt)?.result==='正确')mastery.add(review.evidencePoints?.[id] ? pointKey({...review,point:review.evidencePoints[id]}) : pointKey(review))
    }
  }
  const total=submissions.size*8+completePlans.size*12+corrections.size*10+mastery.size*20
  const tier=tiers.reduce((best,item,index)=>item.min<=total?index:best,0)
  const week=Array.from({length:7},(_,index)=>{const date=addDays(today,index-6);return {date,done:days.has(date)}})
  return {total,tier,current:tiers[tier],next:tiers[tier+1],tiers,week,submissions:submissions.size,completePlans:completePlans.size,corrections:corrections.size,mastery:mastery.size}
}

// Original examples written for public use. They do not come from the private packs.
export const topics={
  math:{title:'高等数学',id:'public-math-power',module:'math',name:'幂函数求导',
    question:'设 $f(x)=3x^2-5x+1$。$f\'(2)$ 等于多少？',options:['2','7','9','12'],key:1,
    explanation:'逐项求导得 $f\'(x)=6x-5$，代入 $x=2$ 得 $12-5=7$。'},
  econ:{title:'经济学',id:'public-econ-cost',module:'economics_choice',name:'机会成本',
    question:'你用一小时参加免费讲座。在所有可行替代活动中，价值最高的是一小时可赚 60 元的兼职。参加讲座的机会成本是什么？',
    options:['零，因为没有门票','放弃的 60 元兼职收入','所有替代活动收益的总和','讲座的价值'],key:1,
    explanation:'机会成本是被放弃的最佳可行替代选项的价值。这里是那一小时的 60 元兼职收入。'},
  english:{title:'英语',id:'public-english-inference',module:'careful_reading',name:'阅读推断',
    passage:'Mina planned to read fifty pages on the train. When she saw the crowded carriage, she put the book back in her bag and opened her audio notes instead.',
    question:'What can be inferred about Mina?',
    options:['She forgot to bring her book.','She canceled the trip.','She changed her study method to suit the situation.','She finished reading fifty pages.'],key:2,
    explanation:'她带了书，也没有放弃学习。看到车厢拥挤后，她改用音频笔记。文章没有说她完成了五十页。'},
};

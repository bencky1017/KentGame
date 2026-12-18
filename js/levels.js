// 顺序与原地址一致。每一关的答案是下一页的文件名，保留大小写和标点。
const quest = (() => {
  const levels = [
    { file: 'Kent_Game', question: '1+1=?', hint: '没有提示',
      guide: '从最简单的加法开始。输入结果，或用它替换地址栏中的 Kent_Game。' },
    { file: '2', question: '... --- ...', hint: '一个特殊的指令',
      guide: '点和划代表摩尔斯电码。每组对应一个大写字母。' },
    { file: 'SOS', question: '0,1,1,2,6,45', hint: '键盘上有个按键很好用',
      guide: '试试查看网页源代码。留意注释，把里面的内容倒过来读，找到重复的规律组合。', tool: 'source' },
    { file: '10110', question: 'Level 4', hint: '好像哪里不对',
      guide: '把目光移出题目，留意浏览器标签页上写着什么。', tool: 'title' },
    { file: 'Level-five', question: 'Hello_world', hint: '你好世界',
      guide: '这也是一个脚本的名字。找找它给变量 answer 赋了什么值。', tool: 'script' },
    { file: 'mygod', question: 'answer:elosnoc', hint: '没有提示',
      guide: '把冒号后的字母倒过来，去对应的地方查看 rewsna。图里的主角用英文怎么说？', tool: 'console' },
    { file: 'cat', question: 'background-color:black', hint: '其实也不一定',
      guide: '如果文字和背景恰好同色，改变背景就能让它出现。', tool: 'contrast' },
    { file: 'userselect', image: 'level_8.jpg', hint: '这是干什么的',
      guide: '文件里不只有画面。下载原图，用文本编辑器查看末尾的可读字符。', tool: 'file' },
    { file: 'geekmap', question: '信使可覆，器欲难量。', hint: '天地洪荒，空谷传响（字）',
      guide: '把题目和提示放回《千字文》中对照。答案由六个小写字母组成。' },
    { file: 'sizuan', question: '烫烫烫烫（前6位）', hint: '哪里烫',
      guide: '从调试 C/C++ 程序时常见的“烫烫烫”入手。考虑未初始化的内存，用带 0x 前缀的小写十六进制表示。' },
    { file: '0xcccc', question: '8726512641', hint: 'A quick brown fox jumps over the lazy dog.',
      guide: '答案包含五个小写字母和一个英文句点。句点是文件名的一部分，要保留在 .html 前面。' },
    { file: 'about.', question: 'The first four stars in the bowl of the Big Dipper.jpg', hint: '没有提示',
      guide: '先找到北斗前四星的中文合称，再联想苏蕙的一幅织锦。把作品名转为小写拼音。' }
  ];
  const end = 'xuanjitu';

  function page(n) {
    if (n === 0) return 'index.html';
    return (n === levels.length + 1 ? end : levels[n - 1].file) + '.html';
  }

  function check(n, input) {
    const value = input.trim().replace(/\.html$/i, '');
    const expected = page(n + 1).slice(0, -5);
    if (!value) return '先输入你的答案。';
    if (value === expected) return '';
    if (value.toLowerCase() === expected.toLowerCase()) return '答案很接近，请检查字母的大小写。';
    if (value === 'about' && expected === 'about.') return '文件名末尾还差一个英文句点。';
    return '这把钥匙打不开门，再试一次。';
  }

  return { levels, page, check, finish: levels.length + 1 };
})();

if (typeof module !== 'undefined') module.exports = quest;

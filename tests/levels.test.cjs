const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const quest = require('../js/levels.js');

const file = name => fs.readFileSync(path.join(__dirname, '..', name));
const html = n => file(quest.page(n)).toString();

test('首页、十二道题和结束页均可通过原始地址访问', () => {
  const routes = ['index', 'Kent_Game', '2', 'SOS', '10110', 'Level-five', 'mygod',
    'cat', 'userselect', 'geekmap', 'sizuan', '0xcccc', 'about.', 'xuanjitu'];
  assert.equal(quest.levels.length, 12);
  routes.forEach((name, n) => {
    assert.equal(quest.page(n), name + '.html');
    assert.ok(html(n).includes('data-page="' + n + '"'));
    for (const item of html(n).matchAll(/(?:src|href)="([^"]+)"/g)) {
      assert.ok(file(item[1]).length, item[1]);
    }
  });
});

test('每关接受正确文件名或包含扩展名的答案，拒绝错误输入', () => {
  for (let n = 1; n < quest.finish; n++) {
    const expected = quest.page(n + 1);
    assert.equal(quest.check(n, expected), '');
    assert.equal(quest.check(n, ' ' + expected.slice(0, -5) + ' '), '');
    for (const wrong of ['', ' ', 'index', '../' + expected, '<img>', 'https://example.com/']) {
      assert.ok(quest.check(n, wrong));
    }
  }
  assert.ok(quest.check(2, 'sos'));
  assert.ok(quest.check(11, 'about.html'));
  assert.equal(quest.check(11, 'about..html'), '');
});

test('源码、标题、变量、隐藏文字和原图尾部的线索未丢失', () => {
  assert.match(html(3), /<!-- 制进二位5,3,3,1,1,1 -->/);
  assert.match(html(4), /<title>Answer：Level-five<\/title>/);
  assert.match(file('Hello_world.js').toString(), /mygod\.html/);
  assert.match(file('javascript.js').toString(), /var rewsna/);
  assert.match(html(7), />userselect<\/span>/);
  const picture = file(quest.levels[7].image);
  assert.equal(createHash('sha256').update(picture).digest('hex'),
    '8bf405d02f6b17403045e457bfdaa9ac8c597686bfa4d1d0af0f1298ab94f47b');
  assert.ok(picture.toString('latin1').endsWith('answer:' + quest.page(9)));
});

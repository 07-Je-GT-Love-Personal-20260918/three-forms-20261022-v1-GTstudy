/* Normalized Bible addresses. The text of the edition stays with its publisher's reader. */
(() => {
  const bookRows = `GEN|50|創|创 創世記 创世记 Genesis Gen
EXO|40|出|出埃及記 出埃及记 Exodus Exod
LEV|27|利|利未記 利未记 Leviticus Lev
NUM|36|民|民數記 民数记 Numbers Num
DEU|34|申|申命記 申命记 Deuteronomy Deut
JOS|24|書|书 約書亞記 约书亚记 Joshua Josh
JDG|21|士|士師記 士师记 Judges Judg
RUT|4|得|路得記 路得记 Ruth
1SA|31|撒上|撒母耳記上 撒母耳记上 1Samuel 1Sam
2SA|24|撒下|撒母耳記下 撒母耳记下 2Samuel 2Sam
1KI|22|王上|列王紀上 列王纪上 1Kings 1Kgs
2KI|25|王下|列王紀下 列王纪下 2Kings 2Kgs
1CH|29|代上|歷代志上 历代志上 1Chronicles 1Chr
2CH|36|代下|歷代志下 历代志下 2Chronicles 2Chr
EZR|10|拉|以斯拉記 以斯拉记 Ezra
NEH|13|尼|尼希米記 尼希米记 Nehemiah Neh
EST|10|斯|以斯帖記 以斯帖记 Esther Esth
JOB|42|伯|約伯記 约伯记 Job
PSA|150|詩|诗 詩篇 诗篇 Psalm Psalms Psa Ps
PRO|31|箴|箴言 Proverbs Prov
ECC|12|傳|传 傳道書 传道书 Ecclesiastes Eccl
SNG|8|歌|雅歌 Song
ISA|66|賽|赛 以賽亞書 以赛亚书 Isaiah Isa
JER|52|耶|耶利米書 耶利米书 Jeremiah Jer
LAM|5|哀|耶利米哀歌 Lamentations Lam
EZK|48|結|结 以西結書 以西结书 Ezekiel Ezek
DAN|12|但|但以理書 但以理书 Daniel Dan
HOS|14|何|何西阿書 何西阿书 Hosea Hos
JOL|3|珥|約珥書 约珥书 Joel
AMO|9|摩|阿摩司書 阿摩司书 Amos
OBA|1|俄|俄巴底亞書 俄巴底亚书 Obadiah Obad
JON|4|拿|約拿書 约拿书 Jonah Jon
MIC|7|彌|弥 彌迦書 弥迦书 Micah Mic
NAM|3|鴻|鸿 那鴻書 那鸿书 Nahum Nah
HAB|3|哈|哈巴谷書 哈巴谷书 Habakkuk Hab
ZEP|3|番|西番雅書 西番雅书 Zephaniah Zeph
HAG|2|該|该 哈該書 哈该书 Haggai Hag
ZEC|14|亞|亚 撒迦利亞書 撒迦利亚书 Zechariah Zech
MAL|4|瑪|玛 瑪拉基書 玛拉基书 Malachi Mal
MAT|28|太|馬太福音 马太福音 Matthew Matt Mt
MRK|16|可|馬可福音 马可福音 Mark Mk
LUK|24|路|路加福音 Luke Lk
JHN|21|約|约 約翰福音 约翰福音 John Jn
ACT|28|徒|使徒行傳 使徒行传 Acts
ROM|16|羅|罗 羅馬書 罗马书 Romans Rom
1CO|16|林前|哥林多前書 哥林多前书 1Corinthians 1Cor
2CO|13|林後|林后 哥林多後書 哥林多后书 2Corinthians 2Cor
GAL|6|加|加拉太書 加拉太书 Galatians Gal
EPH|6|弗|以弗所書 以弗所书 Ephesians Eph
PHP|4|腓|腓立比書 腓立比书 Philippians Phil
COL|4|西|歌羅西書 歌罗西书 Colossians Col
1TH|5|帖前|帖撒羅尼迦前書 帖撒罗尼迦前书 1Thessalonians 1Thess
2TH|3|帖後|帖后 帖撒羅尼迦後書 帖撒罗尼迦后书 2Thessalonians 2Thess
1TI|6|提前|提摩太前書 提摩太前书 1Timothy 1Tim
2TI|4|提後|提后 提摩太後書 提摩太后书 2Timothy 2Tim
TIT|3|多|提多書 提多书 Titus Tit
PHM|1|門|门 腓利門書 腓利门书 Philemon Phlm
HEB|13|來|来 希伯來書 希伯来书 Hebrews Heb
JAS|5|雅|雅各書 雅各书 James Jas
1PE|5|彼前|彼得前書 彼得前书 1Peter 1Pet
2PE|3|彼後|彼后 彼得後書 彼得后书 2Peter 2Pet
1JN|5|約壹|约壹 约一 約一 約翰一書 约翰一书 1John 1Jn
2JN|1|約貳|约贰 约二 約二 約翰二書 约翰二书 2John 2Jn
3JN|1|約參|约参 约三 約三 約翰三書 约翰三书 3John 3Jn
JUD|1|猶|犹 猶大書 犹大书 Jude
REV|22|啟|启 啓 啟示錄 啓示錄 启示录 Revelation Rev`;
  const aliases = new Map();
  for (const row of bookRows.split('\n')) {
    const [code, chapters, label, terms] = row.split('|');
    const book = {code, chapters: Number(chapters), label};
    for (const alias of [label, ...terms.split(' ')]) aliases.set(alias.toLowerCase(),book);
  }
  const books = [...aliases.keys()].sort((a,b) => b.length - a.length).map(alias => alias.replace(/^([123])(?=[a-z])/,'$1[ \\t]*'));
  const start = new RegExp('(' + books.join('|') + ')[ \\t]*[.．]?[ \\t]*(?:第[ \\t]*)?([0-9]{1,3})(?![0-9])','gi');
  const chapterWord = /^\s*[章篇]/;
  const numberedVerse = /^\s*[:：]\s*([0-9]{1,3})(?![0-9])/;
  const naturalVerse = /^\s*(?:第\s*)?([0-9]{1,3})\s*[节節]/;
  const endRange = /^[ \t]*(?:[-–—－~～]|至|到)[ \t]*([0-9]{1,3})(?![0-9])(?:[ \t]*[:：][ \t]*([0-9]{1,3})(?![0-9]))?/;
  const continuation = /^[ \t]*[、,，][ \t]*([0-9]{1,3})(?![0-9])/;
  const digits = source => source.replace(/[０-９]/g, character => String(character.charCodeAt(0) - 0xFF10));

  function segment(text, offset, book, chapter, verse) {
    let endChapter = chapter, endVerse = verse;
    const range = endRange.exec(text.slice(offset));
    if (range) {
      const right = Number(range[1]);
      const rightVerse = Number(range[2]);
      if (range[2]) {
        endChapter = right;
        endVerse = rightVerse;
      } else if (verse) endVerse = right;
      else endChapter = right;
      if (endChapter < chapter || endChapter > book.chapters || endVerse > 176 ||
          (endChapter === chapter && endVerse < verse)) return null;
      offset += range[0].length;
    }
    return {chapter, verse, endChapter, endVerse, offset};
  }

  function parse(source) {
    const text = digits(source);
    const matches = [];
    start.lastIndex = 0;
    let match;
    while ((match = start.exec(text))) {
      const alias = match[1].replace(/[ \t]/g,'').toLowerCase();
      const book = aliases.get(alias);
      if (/[a-z]/.test(alias) && /[a-z]/i.test(text[match.index - 1] || '')) continue;
      let chapter = Number(match[2]);
      let offset = start.lastIndex;
      let verse = 0;
      const word = chapterWord.exec(text.slice(offset));
      if (word) offset += word[0].length;
      const foundVerse = (word ? naturalVerse : numberedVerse).exec(text.slice(offset));
      if (foundVerse) {
        verse = Number(foundVerse[1]);
        if (!verse || verse > 176) continue;
        offset += foundVerse[0].length;
      } else if (book.chapters === 1 && chapter > 1 && !word) {
        verse = chapter;
        chapter = 1;
      }
      if (chapter < 1 || chapter > book.chapters) continue;
      // These two abbreviations frequently occur as ordinary Chinese prose.
      if (!verse && !word && ['多','来','來','但','可','得','歌','門','门'].includes(alias)
          && !endRange.test(text.slice(offset)) && /[\p{Script=Han}]/u.test(text[offset] || '')) continue;
      let item = segment(text,offset,book,chapter,verse);
      if (!item) continue;
      const passages = [item];
      while (verse) {
        const more = continuation.exec(text.slice(item.offset));
        if (!more || /[：:]/.test(text[item.offset + more[0].length] || '')) break;
        const number = Number(more[1]);
        if (!number || number > 176) break;
        const next = segment(text,item.offset + more[0].length,book,item.endChapter,number);
        if (!next) break;
        passages.push(next);
        item = next;
      }
      start.lastIndex = item.offset;
      matches.push({index:match.index, end:item.offset, book, passages, label:source.slice(match.index,item.offset)});
    }
    return matches;
  }

  const chapterLabel = (from,to) => from === to ? from + '章' : from + '–' + to + '章';
  function views(reference) {
    const result = [];
    for (const passage of reference.passages) {
      const {chapter,verse,endChapter,endVerse} = passage;
      for (let c = chapter; c <= endChapter; c++) {
        const from = c === chapter ? verse : 0;
        const to = c === endChapter ? endVerse : 0;
        const section = from ? (to ? (to === from ? String(from) : from + '-' + to) : String(from))
          : to ? '1-' + to : '';
        const query = new URLSearchParams({chineses:reference.book.label,chap:c,VERSION:'rcuv'});
        if (section && (chapter === endChapter || c === endChapter)) query.set('sec',section);
        const chapterStart = from && chapter !== endChapter && c === chapter ? '#' + c + ':' + from : '';
        const fhl = 'https://bible.fhl.net/new/read.php?' + query + chapterStart;
        const anchor = from ? c + '.' + from + (to && to !== from ? '-' + to : '') : to ? c + '.1-' + to : c;
        const bible = 'https://www.bible.com/zh-TW/bible/139/' + reference.book.code + '.' + anchor + '.RCUV';
        const label = section && (chapter === endChapter || c === endChapter)
          ? reference.book.label + c + ':' + section : chapterStart ? reference.book.label + c + ':' + from + ' 起' : reference.book.label + chapterLabel(c,c);
        result.push({label,fhl,bible,code:reference.book.code,chapter:c,from,to});
      }
    }
    return result;
  }

  globalThis.GTScriptureReferences = {parse,views};
})();

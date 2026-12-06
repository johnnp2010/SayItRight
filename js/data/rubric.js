// Thang đánh giá phát âm theo Ma (2015) – 6 tiêu chí, 5 mức
const CRITS = ["vowels", "consonants", "intonation", "wordstress", "rhythm", "sentstress"];
const RUBRIC = {
  vowels: {
    name: "Nguyên âm",
    en: "Vowels",
    tip: "Luyện nhóm “Cặp dễ nhầm” (ship/sheep, sat/seat), nghe mẫu rồi đọc thật chậm từng âm.",
    lv: {
      5: [
        "Mispronounced vowels are rare and cause no distraction or miscommunication.",
        "Hiếm khi phát âm sai nguyên âm; không gây xao nhãng hay hiểu lầm.",
      ],
      4: [
        "Vowel errors occur occasionally (especially in vowel dense contexts) but do not lead to miscommunication.",
        "Thỉnh thoảng sai nguyên âm (nhất là chỗ nhiều nguyên âm liền nhau) nhưng không gây hiểu lầm.",
      ],
      3: [
        "Vowel errors (such as /iː, ɪ/) occur frequently and inconsistently but do not usually cause miscommunication.",
        "Hay sai nguyên âm (như /iː/ và /ɪ/) nhưng không đều, thường không gây hiểu lầm.",
      ],
      2: [
        "Some vowels (such as /i, ɪ/, /e, eɪ/, /ɑː, aɪ/) are consistently confused or mispronounced and cause miscommunication or distraction.",
        "Một số nguyên âm (như /i/-/ɪ/, /e/-/eɪ/, /ɑː/-/aɪ/) bị nhầm hoặc phát âm sai liên tục, gây hiểu lầm hoặc xao nhãng.",
      ],
      1: [
        "Vowel errors (such as /ɛ, æ/, /ɑ, ʌ/, /u, ʊ/, /ɔ, oʊ/) are frequent and distracting and often cause miscommunication.",
        "Sai nguyên âm thường xuyên (như /ɛ/-/æ/, /ɑ/-/ʌ/, /u/-/ʊ/, /ɔ/-/oʊ/), gây xao nhãng và hay gây hiểu lầm.",
      ],
    },
  },
  consonants: {
    name: "Phụ âm",
    en: "Consonants",
    tip: "Luyện các nhóm “Âm cuối”, “Âm TH”, “Âm R/L” ở tab Luyện nói.",
    lv: {
      5: [
        "Mispronounced consonants are rare and cause no distraction or miscommunication.",
        "Hiếm khi sai phụ âm; không gây xao nhãng hay hiểu lầm.",
      ],
      4: [
        "Most consonants are pronounced correctly most of the time, but troubles with consonant clusters, word-final consonants, etc. persist.",
        "Phần lớn phụ âm đúng phần lớn thời gian, nhưng vẫn gặp khó với cụm phụ âm, phụ âm cuối từ, v.v.",
      ],
      3: [
        "Frequent but inconsistent consonant errors occur, such as /w, v/, /s, z/.",
        "Sai phụ âm khá thường xuyên nhưng không đều, ví dụ /w/-/v/, /s/-/z/.",
      ],
      2: [
        "Some consonants (such as /f, h/, /t, d/, /k, g/) are consistently confused or mispronounced and cause miscommunication or distraction.",
        "Một số phụ âm (như /f/-/h/, /t/-/d/, /k/-/g/) bị nhầm hoặc sai liên tục, gây hiểu lầm hoặc xao nhãng.",
      ],
      1: [
        "Consonant errors (such as /p, b/, /p, f/, /m, n/, /n, l/, /l, r/) are frequent and distracting and cause miscommunication.",
        "Sai phụ âm thường xuyên (như /p/-/b/, /p/-/f/, /m/-/n/, /n/-/l/, /l/-/r/), gây xao nhãng và hiểu lầm.",
      ],
    },
  },
  intonation: {
    name: "Ngữ điệu",
    en: "Intonation",
    tip: "Shadowing các câu hỏi trong bài hội thoại: lên giọng ở câu hỏi Yes/No, xuống giọng ở câu trần thuật và câu hỏi Wh-.",
    lv: {
      5: [
        "A variety of intonation patterns effectively reflect the speakers' intent (e.g., questioning, apology, sarcasm, etc.).",
        "Nhiều kiểu ngữ điệu thể hiện hiệu quả ý định của người nói (hỏi, xin lỗi, mỉa mai…).",
      ],
      4: [
        "Intonation is employed effectively to express emotion, but one particular pattern is overused.",
        "Dùng ngữ điệu hiệu quả để thể hiện cảm xúc, nhưng lạm dụng một kiểu.",
      ],
      3: [
        "Intonation is usually correct but occasionally misleads listeners.",
        "Ngữ điệu thường đúng nhưng thỉnh thoảng làm người nghe hiểu sai.",
      ],
      2: [
        "Rising and falling intonation patterns are sometimes used appropriately but often impede understanding.",
        "Lên giọng và xuống giọng đôi khi đúng chỗ nhưng thường gây khó hiểu.",
      ],
      1: [
        "Intonation is used inappropriately and interferes with communication or is distracting.",
        "Dùng ngữ điệu không phù hợp, cản trở giao tiếp hoặc gây xao nhãng.",
      ],
    },
  },
  wordstress: {
    name: "Trọng âm từ",
    en: "Word stress",
    tip: "Tra từ điển để biết âm tiết nhấn, đọc to từ nhiều âm tiết và nhấn mạnh âm tiết chính.",
    lv: {
      5: [
        "Misplaced word stress is rare and causes no distraction or miscommunication.",
        "Hiếm khi đặt sai trọng âm từ; không gây xao nhãng hay hiểu lầm.",
      ],
      4: [
        "Misplaced word stress is rare and it only occurs in multisyllabic words.",
        "Hiếm khi sai trọng âm và chỉ xảy ra ở từ nhiều âm tiết.",
      ],
      3: [
        "Misplacement happens in a variety of words, but meaning is not hindered.",
        "Sai trọng âm ở nhiều loại từ khác nhau nhưng không ảnh hưởng nghĩa.",
      ],
      2: [
        "Due to frequent and confusing word stress errors, context is greatly needed for the listener to understand the intended meaning.",
        "Sai trọng âm thường xuyên và gây rối, người nghe phải dựa nhiều vào ngữ cảnh để hiểu.",
      ],
      1: [
        "Frequent word-stress misplacement causes miscommunication and annoys listeners.",
        "Sai trọng âm liên tục gây hiểu lầm và làm người nghe khó chịu.",
      ],
    },
  },
  rhythm: {
    name: "Nhịp điệu",
    en: "Rhythm",
    tip: "Shadowing cả đoạn hội thoại, đọc liền mạch: nhấn từ nội dung, đọc lướt nhẹ các từ chức năng (to, of, the).",
    lv: {
      5: [
        "Stress-timed rhythm is used naturally and consistently.",
        "Dùng nhịp điệu theo trọng âm (stress-timed) tự nhiên và nhất quán.",
      ],
      4: [
        "Stress-timed rhythm is employed naturally most of the time.",
        "Dùng nhịp stress-timed tự nhiên phần lớn thời gian.",
      ],
      3: [
        "Stress-timed rhythm is employed sometimes but only appears unnaturally and with effort.",
        "Thỉnh thoảng có nhịp stress-timed nhưng nghe thiếu tự nhiên và phải gắng sức.",
      ],
      2: [
        "Rhythm is heavily syllable-timed, but occasionally demonstrates stress-timing.",
        "Nhịp chủ yếu theo từng âm tiết (syllable-timed), thỉnh thoảng mới có nhịp stress-timed.",
      ],
      1: [
        "Rhythm is predominantly and strongly syllable-timed (i.e., very “choppy”).",
        "Nhịp hoàn toàn theo từng âm tiết, nghe rời rạc, ngắt quãng (“choppy”).",
      ],
    },
  },
  sentstress: {
    name: "Trọng âm câu",
    en: "Sentence stress",
    tip: "Khi shadowing, nhấn từ khóa mang thông tin (danh từ, động từ chính, tính từ) và đọc nhẹ từ chức năng.",
    lv: {
      5: [
        "Sentence stress is almost always placed appropriately based on the speaker's communicative intent.",
        "Hầu như luôn đặt trọng âm câu đúng theo ý định giao tiếp.",
      ],
      4: [
        "Sentence stress is placed correctly most of the time, but sometimes misplaced.",
        "Phần lớn đặt đúng trọng âm câu, đôi khi đặt sai.",
      ],
      3: [
        "Sentence stress is employed, but not always correctly (e.g., function words receive stress inappropriately).",
        "Có dùng trọng âm câu nhưng không phải lúc nào cũng đúng (ví dụ nhấn nhầm từ chức năng).",
      ],
      2: [
        "Sentence stress is rarely used or is frequently misplaced, leading to miscommunication or confusion.",
        "Hiếm khi dùng hoặc thường đặt sai trọng âm câu, gây hiểu lầm hoặc rối.",
      ],
      1: [
        "Sentence stress is not used to indicate key words in thought groups.",
        "Không dùng trọng âm câu để nhấn từ khóa trong cụm ý.",
      ],
    },
  },
};

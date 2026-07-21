/* =========================================================
   Phonics Check Buddy — data.js
   Word content for every supported paper year.

   Source of truth: the official DfE Year 1 Phonics Screening
   Check materials. Transcribed verbatim from the verified
   extraction JSON — do NOT edit spelling, order, or hint text.
   Loaded before app.js; exposes window.PCB_DATA.

   Shape:
     window.PCB_DATA = {
       years: ['2026', ...],            // newest first
       papers: {
         '<year>': {
           practice: [{ w, type }, ...],  // 8 warm-up words
           section1: [{ w, type }, ...],  // 20 words, booklet order
           section2: [{ w, type }, ...],  // 20 words, booklet order
           hints:    { '<pseudo>': '<adult pronunciation>' , ... }
         }
       }
     };
   type is 'real' or 'pseudo'. Every pseudo-word has a hint entry.
   ========================================================= */
(function () {
  'use strict';

  window.PCB_DATA = {
    years: ['2026', '2025', '2024', '2023', '2022'],
    papers: {

      /* ------------------------- 2026 ------------------------- */
      '2026': {
        practice: [
          { w: 'in', type: 'real' },
          { w: 'at', type: 'real' },
          { w: 'beg', type: 'real' },
          { w: 'sum', type: 'real' },
          { w: 'ot', type: 'pseudo' },
          { w: 'vap', type: 'pseudo' },
          { w: 'osk', type: 'pseudo' },
          { w: 'ect', type: 'pseudo' }
        ],
        section1: [
          { w: 'jad', type: 'pseudo' },
          { w: 'kib', type: 'pseudo' },
          { w: 'tep', type: 'pseudo' },
          { w: 'ips', type: 'pseudo' },
          { w: 'vaff', type: 'pseudo' },
          { w: 'qued', type: 'pseudo' },
          { w: 'dorl', type: 'pseudo' },
          { w: 'shars', type: 'pseudo' },
          { w: 'skop', type: 'pseudo' },
          { w: 'crort', type: 'pseudo' },
          { w: 'zint', type: 'pseudo' },
          { w: 'veest', type: 'pseudo' },
          { w: 'shed', type: 'real' },
          { w: 'lock', type: 'real' },
          { w: 'foot', type: 'real' },
          { w: 'chess', type: 'real' },
          { w: 'clip', type: 'real' },
          { w: 'drill', type: 'real' },
          { w: 'junk', type: 'real' },
          { w: 'quilt', type: 'real' }
        ],
        section2: [
          { w: 'jair', type: 'pseudo' },
          { w: 'plute', type: 'pseudo' },
          { w: 'yurp', type: 'pseudo' },
          { w: 'phime', type: 'pseudo' },
          { w: 'grusp', type: 'pseudo' },
          { w: 'gloast', type: 'pseudo' },
          { w: 'splace', type: 'pseudo' },
          { w: 'scrant', type: 'pseudo' },
          { w: 'low', type: 'real' },
          { w: 'clean', type: 'real' },
          { w: 'dirt', type: 'real' },
          { w: 'theme', type: 'real' },
          { w: 'craft', type: 'real' },
          { w: 'grains', type: 'real' },
          { w: 'scram', type: 'real' },
          { w: 'splits', type: 'real' },
          { w: 'eaten', type: 'real' },
          { w: 'orbits', type: 'real' },
          { w: 'kicking', type: 'real' },
          { w: 'smoother', type: 'real' }
        ],
        hints: {
          ot: "Sound out 'o' (as in 'dog') + 't'.",
          vap: "Sound out 'v' + 'a' (as in 'cat') + 'p'.",
          osk: "Sound out 'o' (as in 'dog') + 's' + 'k'.",
          ect: "Sound out 'e' (as in 'egg') + 'c' + 't'.",
          jad: "Uses the 'j' from 'jet', rhymes with 'sad' — /dʒæd/.",
          kib: "Uses the 'k' from 'kit', rhymes with 'bib' — /kɪb/.",
          tep: "Uses the 't' from 'tub', rhymes with 'step' — /tɛp/.",
          ips: "Uses the 'i' from 'inn', rhymes with 'lips' — /ɪps/.",
          vaff: "Combines the 'v' from 'vest' and the 'aff' from 'affect' — /væf/.",
          qued: "Uses the 'qu' from 'quid', rhymes with 'red' — /kwɛd/.",
          dorl: "Combines the 'd' from 'dear' with the 'or' from 'for' and the 'l' from 'fool' — /dɔːl/.",
          shars: "Uses the 'sh' from 'sheep', rhymes with 'stars' — /ʃɑːs/ or /ʃɑːz/.",
          skop: "Uses the 'sk' from 'skim', rhymes with 'stop' — /skɒp/.",
          crort: "Uses the 'cr' from 'crawl', rhymes with 'snort' — /krɔːt/.",
          zint: "Uses the 'z' from 'zips', rhymes with 'hint' — /zɪnt/.",
          veest: "Combines the 'v' from 'views' with the 'ee' from 'feeds' and the 'st' from 'first' — /viːst/.",
          jair: "Uses the 'j' from 'joke', rhymes with 'lair' — /dʒɛə/.",
          plute: "Uses the 'pl' from 'place', rhymes with 'flute' — /pluːt/.",
          yurp: "Uses the 'y' from 'yard', rhymes with 'burp' — /jɜːp/.",
          phime: "Uses the 'ph' from 'phone', rhymes with 'grime' — /faɪm/.",
          grusp: "Uses the 'gr' from 'grunt', rhymes with 'cusp' — /grʌsp/.",
          gloast: "Uses the 'gl' from 'glow', rhymes with 'boast' — /gləʊst/.",
          splace: "Uses the 'spl' from 'split', rhymes with 'face' — /spleɪs/.",
          scrant: "Uses the 'scr' from 'scrape', rhymes with 'chant' — /skrɑːnt/."
        }
      },

      /* ------------------------- 2025 ------------------------- */
      '2025': {
        practice: [
          { w: 'in', type: 'real' },
          { w: 'at', type: 'real' },
          { w: 'beg', type: 'real' },
          { w: 'sum', type: 'real' },
          { w: 'ot', type: 'pseudo' },
          { w: 'vap', type: 'pseudo' },
          { w: 'osk', type: 'pseudo' },
          { w: 'ect', type: 'pseudo' }
        ],
        section1: [
          { w: 'dup', type: 'pseudo' },
          { w: 'hib', type: 'pseudo' },
          { w: 'gox', type: 'pseudo' },
          { w: 'ags', type: 'pseudo' },
          { w: 'yech', type: 'pseudo' },
          { w: 'quog', type: 'pseudo' },
          { w: 'loip', type: 'pseudo' },
          { w: 'chuss', type: 'pseudo' },
          { w: 'clen', type: 'pseudo' },
          { w: 'stizz', type: 'pseudo' },
          { w: 'pult', type: 'pseudo' },
          { w: 'heeft', type: 'pseudo' },
          { w: 'quiz', type: 'real' },
          { w: 'sell', type: 'real' },
          { w: 'form', type: 'real' },
          { w: 'shark', type: 'real' },
          { w: 'snip', type: 'real' },
          { w: 'clang', type: 'real' },
          { w: 'bunk', type: 'real' },
          { w: 'boils', type: 'real' }
        ],
        section2: [
          { w: 'jigh', type: 'pseudo' },
          { w: 'saunt', type: 'pseudo' },
          { w: 'virp', type: 'pseudo' },
          { w: 'phope', type: 'pseudo' },
          { w: 'sleft', type: 'pseudo' },
          { w: 'thresk', type: 'pseudo' },
          { w: 'spleg', type: 'pseudo' },
          { w: 'strume', type: 'pseudo' },
          { w: 'pie', type: 'real' },
          { w: 'found', type: 'real' },
          { w: 'boom', type: 'real' },
          { w: 'shake', type: 'real' },
          { w: 'spelt', type: 'real' },
          { w: 'floats', type: 'real' },
          { w: 'scrub', type: 'real' },
          { w: 'scribe', type: 'real' },
          { w: 'delay', type: 'real' },
          { w: 'statue', type: 'real' },
          { w: 'counter', type: 'real' },
          { w: 'grateful', type: 'real' }
        ],
        hints: {
          ot: "Sound out 'o' (as in 'dog') + 't'.",
          vap: "Sound out 'v' + 'a' (as in 'cat') + 'p'.",
          osk: "Sound out 'o' (as in 'dog') + 's' + 'k'.",
          ect: "Sound out 'e' (as in 'egg') + 'c' + 't'.",
          dup: "Uses the 'd' from 'dig', rhymes with 'cup' — /dʌp/ or /dʊp/.",
          hib: "Uses the 'h' from 'hill', rhymes with 'bib' — /hɪb/.",
          gox: "Uses the 'g' from 'gap', rhymes with 'box' — /gɒks/.",
          ags: "Uses the 'a' from 'at', rhymes with 'bags' — /ægz/ or /ægs/.",
          yech: "Uses the 'ye' from 'yell' with the 'ch' in 'check' or 'school' — /jɛtʃ/ or /jɛk/.",
          quog: "Uses the 'qu' from 'quiz', rhymes with 'smog' — /kwɒg/.",
          loip: "Combines the 'l' from 'leap' with the 'oi' from 'boil' and the 'p' from 'loop' — /lɔɪp/.",
          chuss: "Uses the 'ch' from 'chick', rhymes with 'fuss' — /tʃʌs/ or /tʃʊs/.",
          clen: "Uses the 'cl' from 'clap', rhymes with 'then' — /klɛn/.",
          stizz: "Uses the 'st' from 'stick', rhymes with 'whizz' — /stɪz/.",
          pult: "Combines the 'p' from 'park' with the 'u' from 'gulp' and the 'lt' from 'melt' — /pʌlt/ or /pʊlt/.",
          heeft: "Combines the 'h' from 'hair' with the 'ee' from 'keep' and the 'ft' from 'swift' — /hiːft/.",
          jigh: "Uses the 'j' from 'jump', rhymes with 'high' — /dʒaɪ/.",
          saunt: "Uses the 's' from 'seeds', rhymes with 'taunt' — /sɔːnt/.",
          virp: "Uses the 'v' from 'void', rhymes with 'chirp' — /vɜːp/ or /vɜrp/.",
          phope: "Uses the 'ph' from 'photo', rhymes with 'scope' — /fəʊp/.",
          sleft: "Uses the 'sl' from 'slant', rhymes with 'theft' — /slɛft/.",
          thresk: "Uses the 'thr' from 'throw', rhymes with 'desk' — /θrɛsk/ or /ðrɛsk/.",
          spleg: "Uses the 'spl' from 'split', rhymes with 'peg' — /splɛg/.",
          strume: "Uses the 'str' from 'strap', rhymes with 'plume' — /struːm/."
        }
      },

      /* ------------------------- 2024 ------------------------- */
      '2024': {
        practice: [
          { w: 'in', type: 'real' },
          { w: 'at', type: 'real' },
          { w: 'beg', type: 'real' },
          { w: 'sum', type: 'real' },
          { w: 'ot', type: 'pseudo' },
          { w: 'vap', type: 'pseudo' },
          { w: 'osk', type: 'pseudo' },
          { w: 'ect', type: 'pseudo' }
        ],
        section1: [
          { w: 'nop', type: 'pseudo' },
          { w: 'yim', type: 'pseudo' },
          { w: 'zeg', type: 'pseudo' },
          { w: 'ild', type: 'pseudo' },
          { w: 'jick', type: 'pseudo' },
          { w: 'sheb', type: 'pseudo' },
          { w: 'deeg', type: 'pseudo' },
          { w: 'quish', type: 'pseudo' },
          { w: 'brop', type: 'pseudo' },
          { w: 'sleen', type: 'pseudo' },
          { w: 'sint', type: 'pseudo' },
          { w: 'doilt', type: 'pseudo' },
          { w: 'shin', type: 'real' },
          { w: 'fang', type: 'real' },
          { w: 'sort', type: 'real' },
          { w: 'chill', type: 'real' },
          { w: 'fled', type: 'real' },
          { w: 'speck', type: 'real' },
          { w: 'ramp', type: 'real' },
          { w: 'corns', type: 'real' }
        ],
        section2: [
          { w: 'bew', type: 'pseudo' },
          { w: 'clune', type: 'pseudo' },
          { w: 'baup', type: 'pseudo' },
          { w: 'cheve', type: 'pseudo' },
          { w: 'blenk', type: 'pseudo' },
          { w: 'froast', type: 'pseudo' },
          { w: 'scrup', type: 'pseudo' },
          { w: 'sprace', type: 'pseudo' },
          { w: 'bar', type: 'real' },
          { w: 'sneak', type: 'real' },
          { w: 'curl', type: 'real' },
          { w: 'doze', type: 'real' },
          { w: 'plank', type: 'real' },
          { w: 'shrimp', type: 'real' },
          { w: 'split', type: 'real' },
          { w: 'stripe', type: 'real' },
          { w: 'relay', type: 'real' },
          { w: 'ending', type: 'real' },
          { w: 'dolphin', type: 'real' },
          { w: 'crackers', type: 'real' }
        ],
        hints: {
          ot: "Sound out 'o' (as in 'dog') + 't'.",
          vap: "Sound out 'v' + 'a' (as in 'cat') + 'p'.",
          osk: "Sound out 'o' (as in 'dog') + 's' + 'k'.",
          ect: "Sound out 'e' (as in 'egg') + 'c' + 't'.",
          nop: "Uses the 'n' from 'net', rhymes with 'mop' — /nɒp/.",
          yim: "Uses the 'y' from 'yell', rhymes with 'dim' — /jɪm/.",
          zeg: "Uses the 'z' from 'zip', rhymes with 'peg' — /zɛg/.",
          ild: "Combines the 'i' from 'ill' and the 'ld' from 'hold' — /ɪld/.",
          jick: "Uses the 'j' from 'just', rhymes with 'pick' — /dʒɪk/.",
          sheb: "Uses the 'sh' from 'ship', rhymes with 'web' — /ʃɛb/.",
          deeg: "Combines the 'd' from 'doom' with the 'ee' from 'weed' and the 'g' from 'big' — /diːg/.",
          quish: "Uses the 'qu' from 'quick', rhymes with 'swish' — /kwɪʃ/.",
          brop: "Uses the 'br' from 'brew', rhymes with 'chop' — /brɒp/.",
          sleen: "Uses the 'sl' from 'slurp', rhymes with 'green' — /sliːn/.",
          sint: "Uses the 's' from 'salt', rhymes with 'mint' — /sɪnt/.",
          doilt: "Uses the 'd' from 'dairy', rhymes with 'spoilt' — /dɔɪlt/.",
          bew: "Uses the 'b' from 'bar', rhymes with 'grew' — /buː/.",
          clune: "Uses the 'cl' from 'close', rhymes with 'prune' — /kluːn/.",
          baup: "Combines the 'b' from 'bell' with the 'au' from 'audio' and the 'p' from 'hop' — /bɔːp/.",
          cheve: "Uses the 'ch' from 'chime', rhymes with 'Steve' — /tʃiːv/.",
          blenk: "Combines the 'bl' from 'blast' with the 'e' from 'bless' and the 'nk' from 'sink' — /blɛnk/.",
          froast: "Uses the 'fr' from 'frost', rhymes with 'toast' — /frəʊst/.",
          scrup: "Uses the 'scr' from 'scrape', rhymes with 'cup' — /skrʌp/ or /skrʊp/.",
          sprace: "Uses the 'spr' from 'sprint', rhymes with 'pace' — /spreɪs/."
        }
      },

      /* ------------------------- 2023 ------------------------- */
      '2023': {
        practice: [
          { w: 'in', type: 'real' },
          { w: 'at', type: 'real' },
          { w: 'beg', type: 'real' },
          { w: 'sum', type: 'real' },
          { w: 'ot', type: 'pseudo' },
          { w: 'vap', type: 'pseudo' },
          { w: 'osk', type: 'pseudo' },
          { w: 'ect', type: 'pseudo' }
        ],
        section1: [
          { w: 'fod', type: 'pseudo' },
          { w: 'bep', type: 'pseudo' },
          { w: 'zat', type: 'pseudo' },
          { w: 'ult', type: 'pseudo' },
          { w: 'heng', type: 'pseudo' },
          { w: 'shob', type: 'pseudo' },
          { w: 'farn', type: 'pseudo' },
          { w: 'chesh', type: 'pseudo' },
          { w: 'trun', type: 'pseudo' },
          { w: 'glork', type: 'pseudo' },
          { w: 'remp', type: 'pseudo' },
          { w: 'deebs', type: 'pseudo' },
          { w: 'chip', type: 'real' },
          { w: 'hill', type: 'real' },
          { w: 'jars', type: 'real' },
          { w: 'shack', type: 'real' },
          { w: 'twin', type: 'real' },
          { w: 'crack', type: 'real' },
          { w: 'tuft', type: 'real' },
          { w: 'ports', type: 'real' }
        ],
        section2: [
          { w: 'jer', type: 'pseudo' },
          { w: 'drave', type: 'pseudo' },
          { w: 'teap', type: 'pseudo' },
          { w: 'phibe', type: 'pseudo' },
          { w: 'slimp', type: 'pseudo' },
          { w: 'craint', type: 'pseudo' },
          { w: 'splet', type: 'pseudo' },
          { w: 'strave', type: 'pseudo' },
          { w: 'boy', type: 'real' },
          { w: 'scoop', type: 'real' },
          { w: 'foam', type: 'real' },
          { w: 'white', type: 'real' },
          { w: 'swept', type: 'real' },
          { w: 'dreams', type: 'real' },
          { w: 'scrap', type: 'real' },
          { w: 'strike', type: 'real' },
          { w: 'elbow', type: 'real' },
          { w: 'tailor', type: 'real' },
          { w: 'sequins', type: 'real' },
          { w: 'whirling', type: 'real' }
        ],
        hints: {
          ot: "Sound out 'o' (as in 'hot') + 't'.",
          vap: "Sound out 'v' + 'a' (as in 'cat') + 'p'.",
          osk: "Sound out 'o' (as in 'hot') + 's' + 'k'.",
          ect: "Sound out 'e' (as in 'egg') + 'c' + 't'.",
          fod: "Uses the 'f' from 'fur', rhymes with 'nod' — /fɒd/.",
          bep: "Uses the 'b' from 'big', rhymes with 'step' — /bɛp/.",
          zat: "Uses the 'z' from 'zoo', rhymes with 'cat' — /zæt/.",
          ult: "Uses the 'u' from 'umbrella', rhymes with 'adult' — /ʊlt/ or /ʌlt/.",
          heng: "Combines the 'h' from 'hall' with the 'e' in 'step' and the 'ng' in 'sing' — /hɛŋ/.",
          shob: "Uses the 'sh' from 'show', rhymes with 'blob' — /ʃɒb/.",
          farn: "Uses the 'f' from 'foil', rhymes with 'barn' — /fɑːn/ or /fɑrn/.",
          chesh: "Uses the 'ch' from 'chess', rhymes with 'fresh' — /tʃɛʃ/.",
          trun: "Uses the 'tr' from 'trap', rhymes with 'spun' — /trʌn/ or /trʊn/.",
          glork: "Uses the 'gl' from 'gloom', rhymes with 'fork' — /glɔːk/ or /glɔrk/.",
          remp: "Combines the 'r' from 'rack' with the 'e' from 'belt' and the 'mp' from 'lamp' — /rɛmp/.",
          deebs: "Combines the 'd' from 'daily' with the 'ee' from 'beech' and the 'bs' from 'grabs' — /diːbs/ or /diːbz/.",
          jer: "Uses the 'j' from 'jaw', rhymes with 'her' — /dʒɜː/ or /dʒɜr/.",
          drave: "Uses the 'dr' from 'drone', rhymes with 'shave' — /dreɪv/.",
          teap: "Uses the 't' from 'tail', rhymes with 'heap' — /tiːp/.",
          phibe: "Uses the 'ph' from 'phone', rhymes with 'tribe' — /faɪb/.",
          slimp: "Uses the 'sl' from 'slide', rhymes with 'crimp' — /slɪmp/.",
          craint: "Uses the 'cr' from 'creep', rhymes with 'paint' — /kreɪnt/.",
          splet: "Uses the 'spl' from 'splash', rhymes with 'bet' — /splɛt/.",
          strave: "Uses the 'str' from 'string', rhymes with 'crave' — /streɪv/."
        }
      },

      /* ------------------------- 2022 ------------------------- */
      '2022': {
        practice: [
          { w: 'in', type: 'real' },
          { w: 'at', type: 'real' },
          { w: 'beg', type: 'real' },
          { w: 'sum', type: 'real' },
          { w: 'ot', type: 'pseudo' },
          { w: 'vap', type: 'pseudo' },
          { w: 'osk', type: 'pseudo' },
          { w: 'ect', type: 'pseudo' }
        ],
        section1: [
          { w: 'bem', type: 'pseudo' },
          { w: 'dax', type: 'pseudo' },
          { w: 'kig', type: 'pseudo' },
          { w: 'eld', type: 'pseudo' },
          { w: 'besh', type: 'pseudo' },
          { w: 'quab', type: 'pseudo' },
          { w: 'barp', type: 'pseudo' },
          { w: 'chell', type: 'pseudo' },
          { w: 'grux', type: 'pseudo' },
          { w: 'smung', type: 'pseudo' },
          { w: 'nesk', type: 'pseudo' },
          { w: 'foint', type: 'pseudo' },
          { w: 'thud', type: 'real' },
          { w: 'hang', type: 'real' },
          { w: 'coin', type: 'real' },
          { w: 'shell', type: 'real' },
          { w: 'twig', type: 'real' },
          { w: 'flick', type: 'real' },
          { w: 'vest', type: 'real' },
          { w: 'horns', type: 'real' }
        ],
        section2: [
          { w: 'vair', type: 'pseudo' },
          { w: 'cloat', type: 'pseudo' },
          { w: 'tirt', type: 'pseudo' },
          { w: 'whike', type: 'pseudo' },
          { w: 'plunt', type: 'pseudo' },
          { w: 'flards', type: 'pseudo' },
          { w: 'spran', type: 'pseudo' },
          { w: 'splew', type: 'pseudo' },
          { w: 'globe', type: 'real' },
          { w: 'teams', type: 'real' },
          { w: 'bowl', type: 'real' },
          { w: 'chase', type: 'real' },
          { w: 'print', type: 'real' },
          { w: 'clouds', type: 'real' },
          { w: 'spree', type: 'real' },
          { w: 'stroke', type: 'real' },
          { w: 'visit', type: 'real' },
          { w: 'fabric', type: 'real' },
          { w: 'trapeze', type: 'real' },
          { w: 'concrete', type: 'real' }
        ],
        hints: {
          ot: "Sound out 'o' (as in 'dog') + 't'.",
          vap: "Sound out 'v' + 'a' (as in 'cat') + 'p'.",
          osk: "Sound out 'o' (as in 'dog') + 's' + 'k'.",
          ect: "Sound out 'e' (as in 'egg') + 'c' + 't'.",
          bem: "Uses the 'b' from 'bad', rhymes with 'gem' — /bɛm/.",
          dax: "Uses the 'd' from 'den', rhymes with 'Max' — /dæks/.",
          kig: "Uses the 'k' from 'key', rhymes with 'dig' — /kɪg/.",
          eld: "Combines the 'e' from 'egg' with the 'ld' from 'old' — /ɛld/.",
          besh: "Uses the 'b' from 'ball', rhymes with 'mesh' — /bɛʃ/.",
          quab: "Uses the 'qu' from 'quid', rhymes with 'jab' or 'swab' — /kwæb/ or /kwɒb/.",
          barp: "Uses the 'b' from 'boil', rhymes with 'harp' — /bɑːp/ or /bɑrp/.",
          chell: "Uses the 'ch' from 'check', rhymes with 'smell' — /tʃɛl/.",
          grux: "Uses the 'gr' from 'grin', rhymes with 'flux' — /grʌks/ or /grʊks/.",
          smung: "Uses the 'sm' from 'smell', rhymes with 'flung' — /smʌŋ/ or /smʊŋ/.",
          nesk: "Uses the 'n' from 'newt', rhymes with 'desk' — /nɛsk/.",
          foint: "Uses the 'f' from 'ferry', rhymes with 'point' — /fɔɪnt/.",
          vair: "Uses the 'v' from 'vest', rhymes with 'hair' — /vɛə/ or /vɛər/.",
          cloat: "Uses the 'cl' from 'clean', rhymes with 'float' — /kləʊt/.",
          tirt: "Uses the 't' from 'torn', rhymes with 'dirt' — /tɜːt/ or /tɜrt/.",
          whike: "Uses the 'wh' from 'whale', rhymes with 'spike' — /waɪk/.",
          plunt: "Uses the 'pl' from 'plank', rhymes with 'stunt' — /plʌnt/ or /plʊnt/.",
          flards: "Uses the 'fl' from 'flank', rhymes with 'cards' — /flɑːdz/ or /flɑːds/.",
          spran: "Uses the 'spr' from 'sprint', rhymes with 'plan' — /spræn/.",
          splew: "Uses the 'spl' from 'splash', rhymes with 'blue' — /spluː/."
        }
      }

    }
  };

})();

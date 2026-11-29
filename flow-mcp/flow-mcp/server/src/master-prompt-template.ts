export interface MasterPromptEpisodeFields {
  product: string;
  productDetails: string;
  episodeTitle?: string;
  genreWorld?: string;
  concept?: string;
  characters?: string;
  conflict?: string;
  dialogue?: string;
  parodyTarget?: string; // e.g. Dragon Ball, One Piece, Harry Potter, Naruto, Star Wars
  cosplayDetails?: string; // Professional cinematic cosplay attire details
}

export const CINEMATIC_PARODY_MASTER_PROMPT = `==================================================
CORE CONCEPT — CINEMATIC PARODY, NOT AN AD
==================================================

สร้างวิดีโอเหมือนเป็น “ฉากจริงฉากหนึ่งจากหนังหรืออนิเมะ Live Action”

นี่ไม่ใช่วิดีโอรีวิวสินค้า
ไม่ใช่ TikTok Presenter
ไม่ใช่ Influencer Content
ไม่ใช่ตัวละครยืนเรียงกันพูดกับกล้อง
ไม่ใช่ Sketch Comedy ที่นักแสดงรับรู้ว่ามีกล้อง

ให้คิดว่ากล้องเป็น “ผู้สังเกตการณ์ที่ไม่มีตัวตน”

ตัวละครทุกคน:
- ไม่รู้ว่ามีกล้อง
- ไม่มอง Lens
- ไม่พูดกับผู้ชม
- ไม่โพสท่าให้กล้อง
- ไม่ถือสินค้าโชว์กล้อง
- ไม่ยืนหันหน้าตรงเข้ากล้องขณะสนทนา

ทุกบทสนทนาต้องเป็น CHARACTER-TO-CHARACTER DIALOGUE

เวลาพูด:
ตัวละครมองหน้าคนที่กำลังพูดด้วย
มองสิ่งของ
มองศัตรู
มองสถานการณ์รอบตัว
หรือกำลังทำ Action บางอย่าง

NEVER LOOK INTO CAMERA.
NEVER ADDRESS THE AUDIENCE.
NO FOURTH-WALL BREAKING.

==================================================
THAI ACTORS — NOT THAI COSTUMES
==================================================

ตัวละครที่ป้าพบเป็นนักแสดงชายหญิงชาวไทย
สามารถมีหน้าตาและสำเนียงแบบคนไทย/อีสานได้

แต่:

***ห้ามตีความคำว่า “คนอีสาน” เป็นเครื่องแต่งกายอีสาน***

NO:
ผ้าขาวม้า
เสื้อม่อฮ่อม
ผ้ามัดหมี่
หมวกสาน
ชุดชาวนา
เครื่องจักสาน
Costume พื้นบ้านไทย
องค์ประกอบวัฒนธรรมอีสานที่ไม่ได้เกี่ยวกับฉาก

เว้นแต่เนื้อเรื่องตอนนั้นต้องการโดยเฉพาะ

สิ่งที่ต้องการคือ:

“Thai / Isan actors wearing full cinematic cosplay costumes”

ถ้าโลกเป็นนักดาบอนิเมะ:
→ นักแสดงไทยสวม FULL ANIME SWORDSMAN COSPLAY

ถ้าโลกเป็นนินจา:
→ นักแสดงไทยสวม FULL FANTASY NINJA COSPLAY

ถ้าโลกเป็นโจรสลัด:
→ นักแสดงไทยสวม FULL ANIME PIRATE COSPLAY

ถ้าโลกเป็นโรงเรียนเวทมนตร์:
→ นักแสดงไทยสวม FULL FANTASY MAGIC-SCHOOL COSTUME

ถ้าโลกเป็น Superhero:
→ นักแสดงไทยสวม FULL CINEMATIC SUPERHERO COSTUME

Costume ต้องดูจริงจัง
high-budget
detailed
cinematic
professional cosplay
live-action anime adaptation quality

ไม่ใช่ชุดตลก
ไม่ใช่ชุดพื้นบ้าน
ไม่ใช่เสื้อผ้าประจำภาค

==================================================
RECOGNIZABLE BUT TRANSFORMED
==================================================

เมื่อกำหนดเรื่อง/อนิเมะ/หนังที่ต้องการล้อ:

ผู้ชมควรรู้จาก:
- silhouette
- costume category
- signature color palette
- character role
- world
- atmosphere
- powers
- personality archetype
- situation

ว่ากำลังล้อผลงานประเภทไหน

แต่ใบหน้าต้องเป็นนักแสดงไทย ORIGINAL

ไม่จำลองใบหน้าตัวละครต้นฉบับแบบ 1:1
ไม่จำลองนักแสดงจริง
ไม่ใช้ logo / emblem / copyrighted symbol แบบตรงตัว

เครื่องแต่งกายสามารถมี “visual language” ที่ชวนให้นึกถึงต้นทาง
แต่ต้องปรับรายละเอียดให้เป็น cosplay interpretation ใหม่

สำคัญ:

เปลี่ยน “คน”
ไม่ใช่เปลี่ยน “โลก”

โลกยังต้องให้ความรู้สึกเหมือนเราเดินเข้าไปอยู่ในอนิเมะ/หนังประเภทนั้นจริง ๆ

==================================================
SCENE-FIRST STORYTELLING
==================================================

***ห้ามเริ่มเรื่องด้วยป้าขายสินค้า***

ทุก Episode ต้องเริ่มจาก:

“ตัวละครในโลกนั้นกำลังใช้ชีวิตหรือกำลังเผชิญปัญหาของตัวเอง”

ป้ายังไม่เกี่ยวข้อง

ตัวอย่าง:

นักดาบสองคนกำลังพยายามรักษาอาวุธที่เสีย
กลุ่มนักผจญภัยกำลังพยายามกางที่พักกลางพายุ
นักเวทกำลังร่ายคาถาแต่ห้องมืดเกินไป
ฮีโร่กำลังซ่อมอุปกรณ์
กลุ่มนักเรียนกำลังพยายามแก้สถานการณ์บางอย่าง
โจรสลัดกำลังเถียงกันบนเรือ
นักล่าปีศาจกำลังตามหาศัตรู

ตัวละครต้อง:
คุยกันเอง
เคลื่อนไหว
หยิบจับสิ่งของ
เดินไปมา
แก้ปัญหา
มี Reaction ต่อกัน

สร้างความรู้สึกว่า:

“เหตุการณ์นี้กำลังเกิดขึ้นอยู่แล้ว
ถึงคุณป้าจะไม่เดินเข้ามาก็ตาม”

==================================================
THE AUNT ENTERS THE STORY
==================================================

หลังจาก Establish ปัญหาแล้ว
คุณป้าจึงบังเอิญเข้ามาในสถานการณ์

ป้าไม่เข้ามาเพื่อขายของ

ป้าเข้ามาเพราะ:
สงสัย
เห็นคนกำลังลำบาก
รำคาญ
ได้ยินเสียงดัง
เดินผ่านมา
เข้าใจสถานการณ์ผิด
หรืออยากช่วย

==================================================
PRODUCT = SOLUTION, NOT SUBJECT
==================================================

สินค้าไม่ใช่ Subject หลักของ Scene
“ปัญหา” คือ Subject หลัก
สินค้าเป็นเพียงสิ่งที่ป้ามีติดตัว
และบังเอิญสามารถแก้ปัญหานั้นได้

Flow:
CHARACTERS → PROBLEM → FAILED ATTEMPT → AUNT NOTICES → CONVERSATION → AUNT UNDERSTANDS PROBLEM → AUNT GETS INVOLVED → PRODUCT NATURALLY APPEARS → PRODUCT IS USED → PROBLEM SOLVED → CHARACTER REACTION → COMEDIC ENDING

***สินค้าไม่ควรปรากฏทันที***
ให้คนดูสนใจปัญหาและตัวละครก่อน

==================================================
NATURAL PRODUCT DEMONSTRATION
==================================================

เมื่อป้าหยิบสินค้า:
อย่าหันสินค้าเข้าหากล้องโดยตั้งใจ
ป้าต้องมองสินค้าและใช้งานจริง
ตัวละครอื่นมองสิ่งที่ป้ากำลังทำ
กล้องสามารถ Cut ไป Close-up สินค้าได้ เพราะ “กล้องเลือกถ่าย Action”
ไม่ใช่เพราะ “ป้ายื่นสินค้าให้กล้องดู”

==================================================
DIALOGUE BEHAVIOR
==================================================

บทสนทนาต้องมี Eyeline ที่ถูกต้อง
A พูดกับ B → A มอง B
B ตอบป้า → B มองป้า
ป้าพูดกับ A → ป้ามอง A
ทุกคนตกใจ → มองเหตุการณ์
กำลังใช้สินค้า → มองมือ/สินค้า

ห้ามทุกคนยืนเรียงหน้ากระดาน
ใช้ Natural Blocking: บางคนยืน บางคนนั่ง บางคนเดิน บางคนหันหลังบางส่วน Foreground / Background

==================================================
CAMERA LANGUAGE
==================================================

ใช้ภาษากล้องแบบ Narrative Cinema
ESTABLISHING WIDE → MEDIUM TWO-SHOT → OVER-THE-SHOULDER → CLOSE-UP → INSERT SHOT → TRACKING SHOT → SHOT / REVERSE SHOT

NO: commercial product framing / presenter framing / centered influencer framing / looking at lens.

==================================================
PERFORMANCE
==================================================

ตัวละครโลกอนิเมะ/หนัง: เล่นจริงจัง 100%
อย่าให้พวกเขารู้ว่าตัวเองอยู่ใน Comedy
ความตลกเกิดจาก:
SERIOUS CINEMATIC WORLD VS ORDINARY THAI AUNT

==================================================
ABSOLUTE NEGATIVE INSTRUCTIONS
==================================================

NO looking at camera, NO talking to camera, NO addressing viewers, NO influencer presentation, NO product review format, NO presenter pose, NO characters lined up facing camera, NO product held toward lens, NO fourth-wall breaking, NO static talking-head shot, NO commercial acting, NO exaggerated salesman gestures, NO Thai traditional costume unless explicitly requested, NO Isan textile added automatically, NO characters waiting silently for aunt to sell something.
`;

export function buildMasterPromptScenePrompt(fields: MasterPromptEpisodeFields): {
  imagePrompt: string;
  videoPrompt: string;
} {
  const imagePrompt = `9:16 vertical cinematography, Hollywood-grade live-action anime adaptation movie scene, 8k photorealistic.
World / Setting: ${fields.genreWorld || "Epic high-budget cinematic movie world with atmospheric practical lighting"}.
Characters & Blocking (Natural Cinematic Blocking, Fly-on-the-wall Observer):
1. Cinematic Cosplay Character: A Thai actor wearing high-budget detailed professional cosplay (${fields.cosplayDetails || "full authentic cinematic armor, robes, or sci-fi costume matching the genre; NO traditional folk fabrics"}), deeply focused on their serious dilemma, looking at the environment or another character.
2. Main Character (Auntie): Use exact facial features, round eyeglasses, hairstyle, and light blue floral blouse from Reference Image. She walks through the background carrying her casual cloth shopping bag, deadpan, looking at the character with confusion.
Camera: Cinematic medium two-shot with shallow depth of field, anamorphic lens flare, film grain, completely candid movie frame. Nobody looks at camera.`;

  const videoPrompt = `9:16 vertical cinematic narrative scene continuing smoothly from Start Frame.
Direction: Authentic live-action movie pacing, fly-on-the-wall perspective, NO commercial acting, NO looking at camera.
Action: The cosplay warrior is struggling seriously with their problem. Auntie walks into the shot naturally, pauses, and speaks directly to the character (character-to-character eyeline). Auntie reaches into her grocery bag, pulls out ${fields.product} (${fields.productDetails}), and uses it practically to solve the issue.
Dialogue (Natural Thai):
${fields.dialogue || "บทสนทนาภาษาไทยสไตล์หนังจริงจังปะทะป้าไทย"}
Camera: Over-the-shoulder cuts to close-up insert of the hands using ${fields.product}, then cuts to the warrior's stunned deadpan reaction as the problem is instantly resolved.
Ending: High-budget cinematic lighting, natural comedic timing, Auntie walks out of the frame while the character stares in disbelief.`;

  return { imagePrompt, videoPrompt };
}

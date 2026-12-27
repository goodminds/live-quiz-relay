// Training lessons. "at" is the part of the screen a number points to; build/make-training.js takes the pictures and writes train-marks.js.
const lesson=(id,min,url,t,ta,g,ga,steps)=>({id,min,url,t:{en:t,ar:ta},g:{en:g,ar:ga},steps:steps.map(([at,en,ar])=>({at,en,ar}))});
const TRAINING=[
{t:{en:'Start',ar:'البداية'},l:[
lesson('1-1',2,'/host','The first screen','الشاشة الأولى','You choose the set of questions for today’s lecture.','تختار مجموعة الأسئلة لمحاضرة اليوم.',[
 ['#sets h2,#sets h3,#sets [data-s]','Each card is one set: one subject or one lecture.','كل بطاقة هي مجموعة: مادة واحدة أو محاضرة واحدة.'],
 ['#sets button,#sets .btn','“Use this set” opens it for the students.','زر Use this set يفتحها للطلاب.'],
 ['.hd0 a.btn','“Add or edit questions” opens the question editor.','زر Add or edit questions يفتح شاشة الأسئلة.'],
 ['#cfg','“Settings”: how phones connect, shortcuts and your pointer.','زر Settings: طريقة اتصال الهواتف والاختصارات وجهاز التقليب.'],
 ['#mb','“Menu” holds everything else: results, help and training.','زر Menu فيه البقية: النتائج والمساعدة والتدريب.']]),
lesson('1-7',2,'/host','The side bar','الشريط الجانبي','You reach every part of the program with one click.','تصل إلى كل أجزاء البرنامج بضغطة واحدة.',[
 ['#rail [data-r=home]','Home: the first screen with your sets.','الرئيسية: الشاشة الأولى وفيها مجموعاتك.'],
 ['#rail [data-r=ask2]','Questions and notes from students. Below it: edit questions, the join card and drawing. More appears when a quiz is open, such as “New group”.','أسئلة الطلاب وملاحظاتهم. وتحتها تحرير الأسئلة وبطاقة الانضمام والرسم. ويظهر المزيد عند فتح مجموعة، مثل زر المجموعة الجديدة.'],
 ['#rail [data-r=edit]','Edit questions: write questions and link slides.','تحرير الأسئلة: اكتب الأسئلة واربط الشرائح.'],
 ['#rail [data-r=board]','Whiteboard: opens an empty board.','السبورة: تفتح سبورة فارغة.'],
 ['#rail [data-r=results]','Past results: every earlier group of students.','النتائج السابقة: كل مجموعات الطلاب السابقة.'],
 ['#rail [data-r=set]','Settings: phones, shortcuts, pointer, PowerPoint, screen and files.','الإعدادات: الهواتف والاختصارات وجهاز التقليب وPowerPoint والشاشة والملفات.'],
 ['#rail [data-r=help]','Help, About and license, and Training are at the bottom, just before “Close the program”.','المساعدة وعن البرنامج والترخيص والتدريب في الأسفل، قبل زر إغلاق البرنامج.'],
 [null,'The arrow at the top, on other pages and during a quiz, goes one step back.','السهم في الأعلى، في الصفحات الأخرى وأثناء الاختبار، يرجع خطوة واحدة.'],
 ['#rail [data-r=wide]','This arrow shows or hides the names.','هذا السهم يُظهر الأسماء أو يخفيها.'],
 [null,'In Settings, Screen, keep the bar always visible, let it hide by itself, or switch it off.','من Settings ثم Screen اجعل الشريط ظاهراً دائماً، أو يختفي تلقائياً، أو أوقفه.']]),
lesson('1-2',3,'/host','How phones reach you','كيف تصل إليك الهواتف','You choose one connection. The program remembers it.','تختار طريقة اتصال واحدة، ويتذكرها البرنامج.',[
 ['#modes label:nth-child(1)','Your own site, for example on Render: a fixed address that works on any network. Best for lectures. It needs one free setup, shown in the next lessons.','Your own site، مثل Render: عنوان ثابت يعمل من أي شبكة، وهو الأفضل للمحاضرات. يحتاج إلى إعداد مجاني مرة واحدة تشرحه الدروس التالية.'],
 ['#modes label:nth-child(2)','Cloudflare: no account, but the address changes and may be slow to appear.','Cloudflare: دون حساب، لكن العنوان يتغير وقد يتأخر ظهوره.'],
 ['#modes label:nth-child(3)','Same Wi-Fi only: no internet, when all phones are on your network.','Same Wi-Fi only: دون إنترنت، إذا كانت كل الهواتف على شبكتك.'],
 ['#rs','“Save and connect” applies your choice.','زر Save and connect يطبّق اختيارك.'],
 [null,'If the firewall asks about “Node.js”, that is the engine inside this program. Allow it on private networks: phones on the same Wi-Fi need it.','إذا سألك جدار الحماية عن Node.js فهو المحرك الموجود داخل هذا البرنامج. اسمح به للشبكات الخاصة، فالهواتف على الواي فاي نفسه تحتاج إليه.'],
 [null,'Antivirus can hold a new version while it checks it. Start it for the first time on the day before the lecture. More in Help: firewall and antivirus.','قد يحتجز مضاد الفيروسات الإصدار الجديد ليفحصه. شغّله أول مرة قبل يوم المحاضرة. التفاصيل في المساعدة: جدار الحماية ومضاد الفيروسات.'],
 [null,'All three ways also work in the Android app. Keep the app open on the screen while students answer. On iPhone and iPad only “Your own site” works.','تعمل الطرق الثلاث في تطبيق Android أيضاً. أبقِ التطبيق مفتوحاً على الشاشة أثناء إجابة الطلاب. وعلى iPhone وiPad يعمل Your own site فقط.']]),
lesson('1-4',6,null,'Your own site 1: upload the folder to GitHub','موقعك الخاص 1: رفع المجلد إلى GitHub','Render reads the “online relay” folder from GitHub, so it goes there first. The picture is a drawing; the real page may look different.','يقرأ Render مجلد online relay من GitHub، لذلك يُرفع إليه أولاً. الصورة رسم توضيحي، وقد يختلف شكل الصفحة الحقيقية.',[
 ['#g1','Open github.com and sign in, or create a free account. Press + and then “New repository”.','افتح github.com وسجّل الدخول أو أنشئ حساباً مجانياً. اضغط + ثم New repository.'],
 ['#g2','Write a name, for example my-quiz.','اكتب اسماً، مثلاً my-quiz.'],
 ['#g3','Choose “Private”, then press “Create repository”.','اختر Private ثم اضغط Create repository.'],
 ['#g4','On the next page press “uploading an existing file”.','في الصفحة التالية اضغط uploading an existing file.'],
 ['#g5','In Live Quiz PRO: Settings, “Your own site”, “Open this folder”. Press Ctrl+A to select everything inside: relay.js, package.json and “app”.','في Live Quiz PRO: افتح Settings ثم Your own site ثم Open this folder. اضغط Ctrl+A لتحديد كل ما بداخله: relay.js وpackage.json وapp.'],
 ['#g6','Drag them onto the page. Drag the contents, not the folder itself.','اسحبها إلى الصفحة. اسحب المحتويات وليس المجلد نفسه.'],
 ['#g7','When all files are listed, press “Commit changes”.','عندما تظهر كل الملفات اضغط Commit changes.']]),
lesson('1-5',6,null,'Your own site 2: create it in Render','موقعك الخاص 2: إنشاؤه في Render','You fill in one form, once. The picture is a drawing; the real page may look different. For Railway, follow its steps in Help.','تملأ نموذجاً واحداً مرة واحدة. الصورة رسم توضيحي، وقد يختلف شكل الصفحة الحقيقية. لاستخدام Railway اتبع خطواته في المساعدة.',[
 ['#r1','Open dashboard.render.com and sign in with GitHub. Press “New”, then “Web Service”.','افتح dashboard.render.com وسجّل الدخول بحساب GitHub. اضغط New ثم Web Service.'],
 ['#r2','Choose your repository and press “Connect”.','اختر المستودع واضغط Connect.'],
 ['#r3','Language: Node. Region: the closest one to you. Leave “Root Directory” empty.','في Language اختر Node. وفي Region اختر الأقرب إليك. واترك Root Directory فارغاً.'],
 ['#r4','Build Command: npm install. Start Command: npm start.','اكتب في Build Command: npm install. وفي Start Command: npm start.'],
 ['#r5','Choose the Free plan.','اختر الخطة Free.'],
 ['#r6','Add an environment variable. Name: RELAY_KEY. Value: the key you copy from Settings, as the next lesson shows. Keep it secret.','أضف متغيراً. الاسم: RELAY_KEY. والقيمة: المفتاح الذي تنسخه من Settings كما في الدرس التالي. حافظ على سريته.'],
 ['#r7','Press Deploy and wait for the word “Live”.','اضغط Deploy وانتظر كلمة Live.'],
 ['#r8','Copy this address.','انسخ هذا العنوان.']]),
lesson('1-6',3,'/host','Your own site 3: connect the program','موقعك الخاص 3: ربط البرنامج','You enter the address once. The program connects by itself after that.','تدخل العنوان مرة واحدة، ثم يتصل البرنامج وحده.',[
 ['#hs','Choose the host. Render is the recommended one; the steps below change with your choice.','اختر الشركة. نوصي بـ Render، وتتغير الخطوات أدناه حسب اختيارك.'],
 ['#ro1','This button opens the “online relay” folder.','هذا الزر يفتح مجلد online relay.'],
 ['#rc','Copy the key from here for RELAY_KEY on the host’s page.','انسخ المفتاح من هنا لتضعه في RELAY_KEY في صفحة الشركة.'],
 ['#ru','Paste the address of your site here.','الصق عنوان موقعك هنا.'],
 ['#rt','Press “Test”. The first time can take a minute.','اضغط Test. قد تستغرق المرة الأولى دقيقة.'],
 ['#rs','Press “Save and connect”. A green dot means it is ready.','اضغط Save and connect. النقطة الخضراء تعني أنه جاهز.'],
 [null,'After a new version of the program, upload the folder to GitHub again. The address and the key stay the same.','بعد كل إصدار جديد من البرنامج ارفع المجلد إلى GitHub من جديد. العنوان والمفتاح لا يتغيران.']]),
lesson('1-3',2,'/host','The join screen','شاشة الانضمام','Students join by scanning one code. They install nothing.','ينضم الطلاب بمسح رمز واحد دون تثبيت شيء.',[
 ['#qr1','Students scan this code with the phone camera and tap Join.','يمسح الطلاب هذا الرمز بكاميرا الهاتف ثم يضغطون Join.'],
 ['#n1','The number of people who joined.','عدد من انضم.'],
 ['#nd','A green dot means the address works. Test it with one phone first.','النقطة الخضراء تعني أن العنوان يعمل. جرّبه بهاتف واحد أولاً.'],
 ['#next','The large button is always the next step. The right arrow key and your pointer do the same.','الزر الكبير هو الخطوة التالية دائماً، ومثله السهم الأيمن وجهاز التقليب.'],
 ['#uc','“Copy address” copies the link, for example for the chat of a Zoom or Teams meeting.','زر Copy address ينسخ الرابط، مثلاً لمحادثة اجتماع Zoom أو Teams.'],
 [null,'Later, press J to show a small code with the address on any question or slide. Drag it where you like; J hides it.','بعد ذلك اضغط J ليظهر رمز صغير مع العنوان فوق أي سؤال أو شريحة. اسحبه إلى المكان المناسب، وJ يخفيه.']]),
lesson('1-8',2,'/host','Join card and online meetings','بطاقة الانضمام والاجتماعات عبر الإنترنت','Late students and online students can join at any moment.','ينضم المتأخرون والمتابعون عن بُعد في أي لحظة.',[
 ['#jc','Press J. A small code with the address appears on the question, slide or whiteboard. Drag it to an empty place. J hides it.','اضغط J. يظهر رمز صغير مع العنوان فوق السؤال أو الشريحة أو السبورة. اسحبه إلى مكان فارغ، وJ يخفيه.'],
 ['#jc [data-j=what]','Choose code and address, code only, or address only.','اختر الرمز مع العنوان أو الرمز فقط أو العنوان فقط.'],
 ['#jc [data-j=more]','Make it larger for a big hall.','كبّره للقاعة الكبيرة.'],
 ['#jc [data-j=copy]','“Copy address” is for the meeting chat. Students who follow on their phone cannot scan the screen.','زر Copy address لمحادثة الاجتماع، فمن يتابع على هاتفه لا يستطيع مسح الشاشة.'],
 ['#jc [data-j=float]','“Above other windows” keeps the card on top of PowerPoint, in Chrome or Edge.','زر Above other windows يُبقي البطاقة فوق PowerPoint في Chrome أو Edge.'],
 [null,'In Zoom or Teams share the whole screen. Online students need your own site or Cloudflare, not “Same Wi-Fi only”.','في Zoom أو Teams شارك الشاشة كاملة. ويحتاج الطلاب عن بُعد إلى موقعك الخاص أو Cloudflare، وليس Same Wi-Fi only.']])]},
{t:{en:'Prepare questions',ar:'تجهيز الأسئلة'},l:[
lesson('2-1',4,'/editor','Write a question','كتابة سؤال','You make a set for any subject and add a question, from the name to the first try.','تنشئ مجموعة لأي مادة وتضيف سؤالاً، من الاسم إلى أول تجربة.',[
 ['#ns','Press “New set”, write the name of the lecture and press “Create”.','اضغط New set واكتب اسم المحاضرة ثم اضغط Create.'],
 ['#add','Press “Add question” for each new question.','اضغط Add question لكل سؤال جديد.'],
 ['[data-k=type]','Choose the type: one correct answer, several, an opinion poll, a word cloud, or a short answer.','اختر النوع: إجابة صحيحة واحدة أو أكثر، أو استطلاع رأي، أو سحابة كلمات، أو إجابة قصيرة.'],
 ['[data-k=stem],#stem,textarea','Write the case or the question here, in any language.','اكتب الحالة أو السؤال هنا، بأي لغة.'],
 ['.o input[type=radio],.o input[type=checkbox]','Mark the correct answer with this circle.','حدّد الإجابة الصحيحة بهذه الدائرة.'],
 ['#pv .ph','This is what students see. The answer is hidden from them until you show it.','هذا ما يراه الطلاب. تبقى الإجابة مخفية عنهم حتى تعرضها.'],
 ['#st','Saving is automatic; there is no save button.','الحفظ تلقائي، ولا يوجد زر للحفظ.'],
 ['#im','Add a picture: choose it, drop it here, or paste it with Ctrl+V.','أضف صورة: اخترها أو اسحبها إلى هنا أو الصقها بـ Ctrl+V.'],
 [null,'Below the choices you can add an explanation, the source and the guideline class. Students see them after the answer.','أسفل الخيارات تستطيع إضافة الشرح والمصدر ودرجة التوصية. يراها الطلاب بعد الإجابة.'],
 [null,'Return to the first screen, press “Use this set”, and answer once with your own phone.','عد إلى الشاشة الأولى واضغط Use this set، وأجب مرة بهاتفك للتجربة.']]),
lesson('2-2',3,'/editor','Many questions from Word','أسئلة كثيرة من Word','You paste a whole list at once.','تلصق قائمة كاملة دفعة واحدة.',[
 ['#d pre','Write your list like this example: number, choices, and a star before the correct choice, or a line “Answer: B”.','اكتب القائمة مثل هذا المثال: رقم، ثم الخيارات، ونجمة قبل الإجابة الصحيحة أو سطر Answer: B.'],
 ['#d textarea','Paste the text here. It accepts text copied from Word, PDF or slides.','الصق النص هنا. يقبل النص المنسوخ من Word أو PDF أو الشرائح.'],
 ['#d .act .main','Add the questions, then check each one in the list.','أضف الأسئلة، ثم راجع كل سؤال في القائمة.']]),
lesson('2-3',2,'/editor','Set settings and copies','إعدادات المجموعة ونسخها','You change the colour and time, and move a set to another device.','تغيّر اللون والوقت، وتنقل المجموعة إلى جهاز آخر.',[
 ['#a2','The colour of all pages of this set.','لون كل صفحات هذه المجموعة.'],
 ['#a3','The usual time limit. A single question can have its own.','الوقت المعتاد. ويمكن أن يكون لسؤال واحد وقت خاص.'],
 ['#a4','With this tick the timer starts as soon as a question opens.','بهذه العلامة يبدأ المؤقّت بمجرد فتح السؤال.'],
 ['#a5','“Save a copy to a file” puts questions, pictures and slides into one file. Open it with “New set” on the other device.','زر Save a copy to a file يجمع الأسئلة والصور والشرائح في ملف واحد. افتحه من New set على الجهاز الآخر.']]),
lesson('2-4',2,'/editor','Print or send','الطباعة والإرسال','You make a PDF of the questions and send it by e-mail.','تجهّز ملف PDF للأسئلة وترسله بالبريد.',[
 ['#p1','Questions only, for the students. In the print window choose “Save as PDF” or your printer.','الأسئلة فقط، للطلاب. في نافذة الطباعة اختر Save as PDF أو طابعتك.'],
 ['#p2','Questions with answers and explanations, for you.','الأسئلة مع الإجابات والشرح، لك أنت.'],
 ['#p3','Save the slides of this set as a PDF.','احفظ شرائح هذه المجموعة كملف PDF.'],
 ['#p4','Your own e-mail program opens with a ready message. Attach the file yourself.','يفتح برنامج بريدك برسالة جاهزة. أرفق الملف بنفسك.']])]},
{t:{en:'Link the slides',ar:'ربط الشرائح'},l:[
lesson('3-1',3,'/editor','Bring your slides into the app','إدخال الشرائح إلى البرنامج','Your presentation becomes part of the set, as a PDF.','يصبح عرضك جزءاً من المجموعة كملف PDF.',[
 ['#dk','Make a PDF first: in PowerPoint, File, Save As, PDF. Then press “Slides”, choose it, and wait a moment.','جهّز ملف PDF أولاً: في PowerPoint اضغط File ثم Save As ثم PDF. بعدها اضغط Slides واختر الملف وانتظر قليلاً.'],
 ['#sg figure:nth-child(1)','Every slide appears as a small picture.','تظهر كل شريحة كصورة صغيرة.'],
 ['#sg figure.on select','Under a slide, choose the question that belongs to it. Links that you already put in PowerPoint are found by themselves.','تحت الشريحة اختر السؤال الخاص بها. والروابط التي وضعتها في PowerPoint تُكتشف تلقائياً.'],
 ['#k3','On Windows and Mac this button makes the PDF for you from the presentation that is open in PowerPoint. Press it again after you change the slides.','في Windows يجهّز هذا الزر ملف PDF من العرض المفتوح في PowerPoint. اضغطه من جديد بعد تعديل الشرائح.'],
 ['#d .act .main','Done. The slides are now part of this set.','انتهيت. أصبحت الشرائح جزءاً من هذه المجموعة.']]),
lesson('3-4',2,'/editor','Read questions from the slides','قراءة الأسئلة من الشرائح','The app finds questions typed on your slides, and you check them.','يجد البرنامج الأسئلة المكتوبة في شرائحك وتراجعها أنت.',[
 ['#rq fieldset .rh','Press “Read questions” in the Slides window. Each question that was found appears here with its slide number.','اضغط Read questions في نافذة Slides. يظهر هنا كل سؤال وُجد مع رقم شريحته.'],
 ['#rq fieldset .ro','Check the choices. The correct answer is marked only if the slide states it; otherwise you choose it.','راجع الخيارات. تُحدَّد الإجابة الصحيحة فقط إذا كانت مكتوبة في الشريحة، وإلا فاخترها أنت.'],
 ['#ra','Add them. Each question is linked to its slide. Text inside a picture cannot be read.','أضفها، فيُربط كل سؤال بشريحته. ولا يُقرأ النص الموجود داخل صورة.']]),
lesson('3-2',2,'/host','Present the slides inside the app','عرض الشرائح من داخل البرنامج','Slides and questions follow each other with one button.','تتوالى الشرائح والأسئلة بزر واحد.',[
 ['#slides canvas','The slide fills the screen. On a tablet: swipe to move, tap the middle to show the buttons. With a mouse, go to the bottom edge.','الشريحة تملأ الشاشة. على التابلت اسحب للتنقل، والمس الوسط لإظهار الأزرار. وبالفأرة انزل إلى الحافة السفلى.'],
 ['#pg','Jump to any slide.','انتقل إلى أي شريحة.'],
 ['#next','When the next slide has a question, this button says “Question”. After the answer you return to the slides.','إذا كان للشريحة التالية سؤال يصبح الزر Question. وبعد الإجابة تعود إلى الشرائح.']]),
lesson('3-6',3,'/host','Presenter view: your private notes','نافذة المحاضر: ملاحظاتك الخاصة','You see your notes and the next slide, and the students do not.','ترى ملاحظاتك والشريحة التالية ولا يراها الطلاب.',[
 [null,'Connect the projector in “Extend” mode: on Windows press Windows+P, on a Mac open System Settings, Displays. Drag the quiz window to the projector, then press N on your keyboard.','صِل جهاز العرض بوضع Extend: في Windows اضغط Windows+P، وفي Mac افتح System Settings ثم Displays. اسحب نافذة الأسئلة إلى جهاز العرض ثم اضغط المفتاح N.'],
 ['#now','What the students see now. On a question the correct answer is marked here for you only.','ما يراه الطلاب الآن. وفي السؤال تكون الإجابة الصحيحة معلّمة هنا لك وحدك.'],
 ['#nxt','The next slide or question.','الشريحة أو السؤال التالي.'],
 ['#nt','Your private notes. Write here, or bring them from PowerPoint in the editor: “Slides”, “Take notes from a PowerPoint file”.','ملاحظاتك الخاصة. اكتب هنا، أو أحضرها من PowerPoint من المحرر: Slides ثم Take notes from a PowerPoint file.'],
 ['#n','This button moves the quiz on the big screen.','هذا الزر يحرّك العرض على الشاشة الكبيرة.']]),
lesson('3-3',4,'/editor','Link questions to PowerPoint','ربط الأسئلة مع PowerPoint','On Windows and Mac you can present from PowerPoint and open questions with a button on the slide.','على Windows وMac تعرض من PowerPoint وتفتح الأسئلة بزر على الشريحة.',[
 ['[data-a=ppt]','Open your presentation in PowerPoint and click the slide where the question belongs. Then choose the question here and press this button.','افتح عرضك في PowerPoint واضغط على الشريحة التي تريد السؤال عندها. ثم اختر السؤال هنا واضغط هذا الزر.'],
 [null,'A “Live quiz” button appears on that slide. Move it where you like. Repeat for each question, then save the presentation.','يظهر زر Live quiz على تلك الشريحة، وتستطيع تحريكه. كرر ذلك لكل سؤال ثم احفظ العرض.'],
 ['[data-a=link]','Or copy the link and put it on any shape with Ctrl+K. This also works in other slide programs.','أو انسخ الرابط وضعه على أي شكل بـ Ctrl+K. يعمل هذا في برامج الشرائح الأخرى أيضاً.'],
 [null,'On a tablet use a PDF instead: see “Bring your slides into the app”.','على التابلت استخدم ملف PDF بدلاً من ذلك: راجع درس إدخال الشرائح إلى البرنامج.']]),
lesson('3-5',3,null,'The lecture with PowerPoint','المحاضرة مع PowerPoint','You move between your slides and the questions. The picture is a drawing.','تنتقل بين شرائحك والأسئلة. الصورة رسم توضيحي.',[
 ['#s0','Before you start: open Live Quiz PRO, press “Use this set”, and let the students join.','قبل أن تبدأ: افتح Live Quiz PRO واضغط Use this set ودع الطلاب ينضمون.'],
 ['#s1','Start the slide show with F5. On a Mac: Command+Return.','ابدأ عرض الشرائح بالمفتاح F5. وعلى Mac: Command+Return.'],
 ['#s2','Press the “Live quiz” button on the slide, or Ctrl+Alt+Q. On a Mac: Control+Option+Q.','اضغط زر Live quiz على الشريحة أو Ctrl+Alt+Q. وعلى Mac: Control+Option+Q.'],
 ['#s3','The question of this slide opens. Students answer, then you show the votes and the answer.','يفتح سؤال هذه الشريحة. يجيب الطلاب، ثم تعرض الأصوات والإجابة.'],
 ['#s4','Press “Back to slides”. The slide show continues where it was.','اضغط Back to slides، فيكمل العرض من مكانه.'],
 [null,'With two screens the quiz window moves to the screen that shows the slides. The first time, a Mac asks for permission to use PowerPoint and your browser: press OK.','مع شاشتين تنتقل نافذة الأسئلة إلى الشاشة التي تعرض الشرائح. وفي أول مرة يطلب Mac الإذن لاستخدام PowerPoint والمتصفح، فاضغط OK.']])]},
{t:{en:'During the lecture',ar:'أثناء المحاضرة'},l:[
lesson('4-1',2,'/host','The question is open','السؤال مفتوح','Students answer while you watch the count.','يجيب الطلاب وأنت تتابع العدد.',[
 ['#left','The case, its picture and the question.','الحالة وصورتها والسؤال.'],
 ['#ops','The choices. Votes stay hidden so that nobody is influenced.','الخيارات. تبقى الأصوات مخفية حتى لا يتأثر أحد.'],
 ['#tsel','Start a timer, or stop it.','ابدأ المؤقّت أو أوقفه.'],
 ['#sp','How many have answered.','عدد من أجاب.'],
 ['#next','“Show votes” closes the question and shows the votes.','زر Show votes يغلق السؤال ويعرض الأصوات.'],
 [null,'Menu, “Sound” turns the sounds on or off.','من Menu ثم Sound تشغّل الأصوات أو توقفها.']]),
lesson('4-2',2,'/host','The votes','الأصوات','You discuss before you show the answer.','تناقش قبل أن تعرض الإجابة.',[
 ['#ops .op','The share and the number of votes for each choice.','نسبة وعدد الأصوات لكل خيار.'],
 ['#rv','“Vote again”: let students discuss, then vote a second time. You see both results.','زر Vote again: دع الطلاب يتناقشون ثم يصوّتون مرة ثانية، وترى النتيجتين.'],
 ['#ct','Bars or columns. The question stays visible with both.','أشرطة أو أعمدة. ويبقى السؤال ظاهراً مع الاثنين.'],
 ['#next','“Show answer” when you are ready.','زر Show answer عندما تكون جاهزاً.']]),
lesson('4-3',1,'/host','The answer','الإجابة','Everybody sees the answer and the explanation.','يرى الجميع الإجابة والشرح.',[
 ['.op.right,.op.ok,#ops .op:nth-child(2)','The correct choice is green.','الخيار الصحيح أخضر.'],
 ['#why','The explanation and its source, also on the phones.','الشرح ومصدره، ويظهر على الهواتف أيضاً.'],
 ['#next','Continue to the next question or back to the slides.','تابع إلى السؤال التالي أو عد إلى الشرائح.']]),
lesson('4-4',1,null,'What the student sees','ماذا يرى الطالب','You know the student’s phone screen.','تعرف شاشة هاتف الطالب.',[
 ['.op,.opt,#ops button','The student taps a choice. It can be changed while the question is open.','يلمس الطالب خياراً، ويمكنه تغييره ما دام السؤال مفتوحاً.'],
 [null,'A student who closes the page returns to the same place by scanning the code again.','إذا أغلق الطالب الصفحة يعود إلى مكانه بمسح الرمز مرة أخرى.']]),
lesson('4-5',3,'/host','Student questions and notes','أسئلة الطلاب والملاحظات','Students ask from their phones, and you send notes to them.','يسأل الطلاب من هواتفهم، وترسل أنت الملاحظات إليهم.',[
 ['#qb','“Questions” or Q opens this list. The number shows how many are waiting.','زر Questions أو المفتاح Q يفتح هذه القائمة، ويظهر عدد الأسئلة المنتظرة.'],
 ['#asks [data-s]','“Share for votes” shows a question to all students without the name. They vote for the ones they want answered.','زر Share for votes يعرض السؤال على كل الطلاب دون الاسم، فيصوّتون لما يريدون إجابته.'],
 ['#asks [data-v]','“Show on screen” displays it large. When you have answered by speaking, “Answered, remove” takes it off the list.','زر Show on screen يعرضه كبيراً على الشاشة، وبعد أن تجيب بصوتك يزيله زر Answered, remove.'],
 ['#o-asks','Choose whether students see only the questions you share, every question, or none.','اختر هل يرى الطلاب الأسئلة التي تشاركها فقط، أو كل الأسئلة، أو لا شيء.'],
 ['.stb [data-w=n]','“Send a note”: type a note or a web address. It appears on every phone.','زر Send a note: اكتب ملاحظة أو عنوان موقع، فيظهر على كل هاتف.']]),
lesson('4-6',3,'/host','Word cloud and short answer','سحابة الكلمات والإجابة القصيرة','Students write their own words, and you decide what the hall sees.','يكتب الطلاب كلماتهم، وأنت تقرر ما تراه القاعة.',[
 [null,'In the editor choose the type “Word cloud” or “Short answer”. On the phone a box appears to write in.','في المحرر اختر النوع Word cloud أو Short answer. فتظهر على الهاتف خانة للكتابة.'],
 ['#open','A word is larger when more students wrote it. A short answer appears as a card. Names are never shown here.','تكبر الكلمة كلما كتبها طلاب أكثر. والإجابة القصيرة تظهر في بطاقة. ولا تظهر الأسماء هنا أبداً.'],
 ['#ct','“Answers” or G opens the list of everything students wrote.','زر Answers أو المفتاح G يفتح قائمة كل ما كتبه الطلاب.'],
 ['#ans [data-h]','“Hide” takes an unsuitable answer off the screen. Press “Show” to bring it back.','زر Hide يزيل الإجابة غير المناسبة عن الشاشة، وزر Show يعيدها.'],
 ['#sa [data-all="0"]','“Hide all” keeps every answer off the screen. Then show only the ones you want.','زر Hide all يُبقي كل الإجابات بعيدة عن الشاشة، ثم تُظهر ما تريده فقط.'],
 [null,'Bad words in Arabic and English are hidden by themselves. “Block student” stops a student who misuses the quiz, and “Students” lets them back in.','تُخفى الكلمات السيئة بالعربية والإنجليزية تلقائياً. وزر Block student يوقف من يسيء الاستخدام، وزر Students يعيده.'],
 ['#ans [data-b]','“Show large” puts one answer in large letters, to discuss it.','زر Show large يعرض إجابة واحدة بخط كبير لمناقشتها.']]),
lesson('4-7',1,'/host','Choose a student by chance','اختيار طالب عشوائياً','You ask one student to speak, and everybody gets a turn.','تطلب من طالب أن يتحدث، ويأخذ الجميع دورهم.',[
 [null,'Press K, or Menu, “Choose a student by chance”. Only students who typed a nickname take part.','اضغط K، أو من Menu اختر Choose a student by chance. يشارك فقط من كتب اسماً مستعاراً.'],
 ['#lt2','The name appears here and on the phone of that student.','يظهر الاسم هنا وعلى هاتف الطالب نفسه.'],
 ['#lt4','If the student has left, choose another. Nobody is chosen twice before everyone has had a turn.','إذا كان الطالب قد غادر فاختر غيره. ولا يتكرر أحد قبل أن يأخذ الجميع دورهم.'],
 ['#lt5','Close takes the name off the screen. Esc does the same.','زر Close يزيل الاسم عن الشاشة، ومثله Esc.']]),
lesson('4-8',2,'/host','Bad words, and blocking a student','الكلمات السيئة وحظر طالب','The screen stays clean, and one student cannot spoil the lecture.','تبقى الشاشة نظيفة، ولا يفسد طالب واحد المحاضرة.',[
 [null,'Bad words in Arabic and English are hidden by themselves: in answers, questions and nicknames. In your list they are marked “bad word”. Press “Show” if one was hidden by mistake.','تُخفى الكلمات السيئة بالعربية والإنجليزية تلقائياً: في الإجابات والأسئلة والأسماء. وتظهر في قائمتك وعليها bad word. اضغط Show إذا أُخفيت كلمة بالخطأ.'],
 ['#ans [data-k]','“Block student” is beside the answer or question. Everything from that student disappears, and the phone cannot send more.','زر Block student بجانب الإجابة أو السؤال. يختفي كل ما أرسله هذا الطالب، ولا يستطيع هاتفه إرسال المزيد.'],
 ['#sa [data-pp]','“Students” opens the list of everybody. “Unblock” lets a student back in, and “Allow name” shows a hidden nickname.','زر Students يفتح قائمة الجميع. زر Unblock يعيد الطالب، وزر Allow name يُظهر اسماً مخفياً.'],
 [null,'In Settings, Screen, turn “Hide bad words” on or off and add your own words, one on each line.','من Settings ثم Screen شغّل Hide bad words أو أوقفه، وأضف كلماتك، كل كلمة في سطر.'],
 [null,'No list catches everything. Look at the answers before you show them.','لا توجد قائمة تكشف كل شيء. راجع الإجابات قبل عرضها.']])]},
{t:{en:'Write and draw',ar:'الكتابة والرسم'},l:[
lesson('5-1',2,'/host','Write on the question or slide','الكتابة على السؤال أو الشريحة','You draw over what is on the screen.','ترسم فوق ما يظهر على الشاشة.',[
 ['#bt','The drawing bar: pen, highlighter, eraser, shapes and text.','شريط الرسم: قلم وتظليل وممحاة وأشكال ونص.'],
 [null,'D opens drawing. Esc closes it. Your drawing is kept for this question.','المفتاح D يفتح الرسم وEsc يغلقه. ويبقى رسمك محفوظاً لهذا السؤال.'],
 [null,'P pen, H highlighter, S shapes, T text, E eraser. X shows a red dot for pointing, also visible in Zoom and Teams.','P قلم، H تظليل، S أشكال، T نص، E ممحاة. وX يُظهر نقطة حمراء للإشارة يراها أيضاً من يتابع في Zoom وTeams.'],
 [null,'The right mouse button opens the tools and colours next to the mouse.','الزر الأيمن للفأرة يفتح الأدوات والألوان بجانب المؤشر.']]),
lesson('5-2',2,'/host','The whiteboard','السبورة','You choose a paper: ECG, grid, lined, checkers or a template.','تختار ورقة: تخطيط قلب أو مربعات أو أسطر أو رقعة أو قالباً.',[
 ['#bt','The same drawing tools. “Background” or V opens the papers.','أدوات الرسم نفسها. زر Background أو المفتاح V يفتح الأوراق.'],
 ['#pap','Choose the pattern, the colour and a ready template. Each page keeps its own.','اختر النقش واللون والقالب الجاهز. لكل صفحة خلفيتها.'],
 [null,'W opens and closes the board. “+” adds a page, “Picture” adds an image, and “Save” keeps the page as a picture.','المفتاح W يفتح السبورة ويغلقها. زر + يضيف صفحة، وPicture يضيف صورة، وSave يحفظ الصفحة كصورة.'],
 [null,'During a PowerPoint show, Ctrl+Alt+W copies the slide to the board so that you can write on it. Your file does not change.','أثناء عرض PowerPoint ينسخ Ctrl+Alt+W الشريحة إلى السبورة لتكتب عليها. ولا يتغير ملفك.']])]},
{t:{en:'After the lecture',ar:'بعد المحاضرة'},l:[
lesson('6-1',2,'/host','Results','النتائج','You see the scores and save them for Excel.','ترى النتائج وتحفظها لـ Excel.',[
 ['#board','The best scores.','أفضل النتائج.'],
 ['#stats','How many answered each question correctly.','نسبة من أجاب عن كل سؤال إجابة صحيحة.'],
 ['#mb','Menu, then “Save results for Excel”. A copy is also kept automatically.','من Menu اختر Save results for Excel. وتُحفظ نسخة تلقائياً أيضاً.'],
 [null,'“Past results” in the side bar shows all earlier groups. Open one to see its students, give it a name, or export it.','زر Past results في الشريط الجانبي يعرض كل المجموعات السابقة. افتح إحداها لترى طلابها أو تسميها أو تصدّرها.'],
 [null,'For the next group press Menu, “New group of students”. Votes, names and drawings start clean, and the old results stay.','للمجموعة التالية اضغط Menu ثم New group of students. تبدأ الأصوات والأسماء والرسوم من جديد، وتبقى النتائج القديمة.']]),
lesson('6-4',2,'/results','Past results','النتائج السابقة','You find any earlier group and export it.','تجد أي مجموعة سابقة وتصدّرها.',[
 ['#q','Search by lecture, group name or date.','ابحث باسم المحاضرة أو المجموعة أو التاريخ.'],
 ['#ls [data-f]','Each group of students has its own entry.','لكل مجموعة طلاب نتيجة مستقلة.'],
 ['#nm','Give the group a name, for example “Year 5, group B”.','اكتب اسماً للمجموعة، مثل: السنة الخامسة، مجموعة ب.'],
 ['#x','Export to Excel.','تصدير إلى Excel.'],
 ['#p','Print, or save as PDF.','الطباعة أو الحفظ كملف PDF.'],
 ['#del','Delete results that you no longer need. This cannot be undone.','احذف النتائج التي لا تحتاج إليها. لا يمكن التراجع عن الحذف.'],
 ['#v table','Below: the share of correct answers for each question, then every student.','في الأسفل: نسبة الإجابات الصحيحة لكل سؤال، ثم كل طالب.']]),
lesson('6-3',2,'/host','The same lecture for a new group','المحاضرة نفسها لمجموعة جديدة','The questions and slides stay; votes, names and drawings start clean.','تبقى الأسئلة والشرائح، وتبدأ الأصوات والأسماء والرسوم من جديد.',[
 ['#dt','Menu, “New group of students”. The program also asks by itself when it opens with an earlier session.','من Menu اختر New group of students. ويسألك البرنامج أيضاً عند فتحه إذا بقيت جلسة سابقة.'],
 ['#dl','Leave the tick to clear your drawings and the whiteboard. Remove it to keep drawings that you prepared.','اترك العلامة لمسح رسومك والسبورة، وأزلها للاحتفاظ برسوم جهزتها.'],
 ['#dy','“New group” starts clean. The earlier results are kept in Past results.','زر New group يبدأ من جديد، وتُحفظ النتائج السابقة في Past results.'],
 [null,'Then students scan the code, and you start PowerPoint or the slides as before. The links on your slides still work.','بعدها يمسح الطلاب الرمز، وتبدأ PowerPoint أو الشرائح كالمعتاد. وتبقى روابط الشرائح صالحة.']])]},
{t:{en:'All settings',ar:'كل الإعدادات'},l:[
lesson('6-2',2,'/host','Settings: Shortcuts','الإعدادات: الاختصارات','You control everything from the keyboard or from your pointer.','تتحكم في كل شيء من لوحة المفاتيح أو جهاز التقليب.',[
 ['#tabs [data-p=keys]','All keys are listed here, and can be switched off.','كل المفاتيح مذكورة هنا، ويمكن إيقافها.'],
 ['#o-keys','Turn the letter keys off if they are pressed by accident. Arrow keys and your pointer keep working.','أوقف مفاتيح الحروف إذا كانت تُضغط بالخطأ. وتبقى الأسهم وجهاز التقليب تعمل.'],
 ['#o-arr','The up and down arrows also move, like the left and right ones.','السهمان ↑ و↓ يحركان أيضاً مثل السهمين ← و→.'],
 ['#o-click','A left mouse click is the next step: on slides only, everywhere, or never.','النقرة اليسرى للخطوة التالية: على الشرائح فقط، أو في كل مكان، أو لا.'],
 ['#o-menu','Turn the right-click menu on or off.','شغّل قائمة الزر الأيمن أو أوقفها.'],
 [null,'The first tab, “Phones”, is explained in the lessons “How phones reach you” and “Your own site”.','التبويب الأول Phones مشروح في درسي كيف تصل إليك الهواتف وموقعك الخاص.'],
 ['#o-wheel','The mouse wheel also moves: down is the next step, up is back.','عجلة الفأرة تنقلك أيضاً: للأسفل الخطوة التالية، وللأعلى رجوع.']]),
lesson('7-1',2,'/host','Settings: Pointer','الإعدادات: جهاز التقليب','You choose what each button of your pointer does.','تختار وظيفة كل زر في جهاز التقليب.',[
 ['#tabs [data-p=ptr]','Open Settings, then “Pointer”.','افتح Settings ثم Pointer.'],
 ['#pk','Press any button on your pointer. The key it sends appears here.','اضغط أي زر في الجهاز، فيظهر هنا المفتاح الذي يرسله.'],
 ['#pm [data-set]','To change a step, press “Set” and then the button on your pointer.','لتغيير خطوة اضغط Set ثم اضغط الزر المطلوب في الجهاز.'],
 ['#o-tap','“Draw without holding”: one click starts a line and another stops it.','خيار Draw without holding: ضغطة تبدأ الخط وضغطة أخرى توقفه.']]),
lesson('7-2',2,'/host','Settings: PowerPoint','الإعدادات: PowerPoint','You choose how the program and PowerPoint work together on Windows and Mac.','تختار كيف يعمل البرنامج مع PowerPoint على Windows وMac.',[
 ['#o-ppt','Keep this on to move between the slides and the questions.','أبقِ هذا الخيار مفعّلاً للتنقل بين الشرائح والأسئلة.'],
 ['#o-hot','The keys that work everywhere: Ctrl+Alt+Q or F8 changes sides, and Ctrl+Alt+W or F9 copies the slide to the whiteboard.','المفاتيح التي تعمل في كل مكان: Ctrl+Alt+Q أو F8 للتنقل، وCtrl+Alt+W أو F9 لنسخ الشريحة إلى السبورة.'],
 ['#o-black','The black-screen button of your pointer opens the question of the slide.','زر الشاشة السوداء في جهاز التقليب يفتح سؤال الشريحة.'],
 ['#o-auto','The question opens by itself when its slide appears.','يفتح السؤال تلقائياً عند ظهور شريحته.']]),
lesson('7-3',2,'/host','Settings: Screen','الإعدادات: الشاشة','You choose what appears on the screen besides the question.','تختار ما يظهر على الشاشة مع السؤال.',[
 ['#o-rail','Side bar: only while you prepare, always, hidden until the mouse touches the edge, or never.','الشريط الجانبي: أثناء التحضير فقط، أو دائماً، أو مخفي حتى تلمس الفأرة الحافة، أو لا يظهر.'],
 ['#o-bar','Bottom bar: hidden on slides and in full screen until the mouse touches the bottom edge, hidden always, or always visible.','الشريط السفلي: مخفي على الشرائح وفي ملء الشاشة حتى تلمس الفأرة الحافة السفلى، أو مخفي دائماً، أو ظاهر دائماً.'],
 ['#o-card','Join card: hidden, code and address, code only, or address only.','بطاقة الانضمام: مخفية، أو الرمز مع العنوان، أو الرمز فقط، أو العنوان فقط.'],
 ['#o-cs','The size of the card.','حجم البطاقة.'],
 ['#cf','Show the card above PowerPoint and other windows.','إظهار البطاقة فوق PowerPoint والنوافذ الأخرى.']]),
lesson('7-4',2,'/host','Settings: Files','الإعدادات: الملفات','You give the slides to students, and you know where your files are.','تعطي الشرائح للطلاب، وتعرف مكان ملفاتك.',[
 ['#o-share','Students can download the slides: no, after the quiz ends, or at any time.','تنزيل الطلاب للشرائح: لا، أو بعد انتهاء الاختبار، أو في أي وقت.'],
 ['#o-close','Closing the last window also stops the program. It waits 2 minutes if students have joined.','إغلاق آخر نافذة يوقف البرنامج أيضاً. وينتظر دقيقتين إذا كان هناك طلاب.'],
 ['#sh2','Your questions, slides and results are in this folder. A new version does not change them.','أسئلتك وشرائحك ونتائجك في هذا المجلد، ولا يغيّرها الإصدار الجديد.'],
 [null,'A new version: install it over the old one, or extract the new portable folder and copy your “data” folder into it. The program first saves a copy of your files in “backups”.','الإصدار الجديد: ثبّته فوق القديم، أو فك ضغط المجلد المحمول الجديد وانسخ إليه مجلد data. ويحفظ البرنامج أولاً نسخة من ملفاتك في backups.']]),
lesson('7-5',2,'/host','Your tablet as the presenter','التابلت كجهاز للمحاضر','You present from a tablet or phone, without the computer.','تقدّم المحاضرة من تابلت أو هاتف دون الحاسوب.',[
 ['#tb','With your own site: this button shows a code only for you. Scan it with your tablet. Never show it to students.','مع موقعك الخاص: يُظهر هذا الزر رمزاً لك وحدك. امسحه بالتابلت، ولا تعرضه على الطلاب.'],
 [null,'Android can also use the APK file. On iPhone and iPad, open your address with /app/ at the end and add it to the Home Screen.','يمكن على Android استخدام ملف APK. وعلى iPhone وiPad افتح عنوانك وفي آخره /app/ وأضفه إلى الشاشة الرئيسية.'],
 [null,'Move your set with “Save a copy to a file”, then “New set” on the tablet. Use one presenter device at a time.','انقل المجموعة بـ Save a copy to a file ثم New set على التابلت. واستخدم جهاز محاضر واحداً في الوقت نفسه.']]),
lesson('7-7',3,null,'The Android app','تطبيق Android','You run the whole lecture from an Android phone or tablet. The picture is a drawing.','تدير المحاضرة كلها من هاتف أو تابلت Android. الصورة رسم توضيحي.',[
 ['#a1','Copy the APK file to the device and open it. Allow the installation from this source once.','انقل ملف APK إلى الجهاز وافتحه. اسمح بالتثبيت من هذا المصدر مرة واحدة.'],
 ['#a2','All questions and tools are in the app. “Menu” at the bottom opens results, help and training.','كل الأسئلة والأدوات داخل التطبيق. وزر Menu في الأسفل يفتح النتائج والمساعدة والتدريب.'],
 ['#a3','Same Wi-Fi only: works at once and needs no internet.','Same Wi-Fi only: يعمل مباشرة ولا يحتاج إلى إنترنت.'],
 ['#a4','Cloudflare: for students on mobile data or another network. No account is needed. Wait for the green dot; it can take a few minutes. It needs a 64-bit device, which most are.','Cloudflare: للطلاب على بيانات الجوال أو شبكة أخرى. لا يحتاج إلى حساب. انتظر النقطة الخضراء، وقد يستغرق ذلك دقائق. ويحتاج إلى جهاز 64-bit، ومعظم الأجهزة كذلك.'],
 ['#a5','Your own site: a fixed address on any network, the best for regular lectures.','Your own site: عنوان ثابت من أي شبكة، وهو الأفضل للمحاضرات المتكررة.'],
 [null,'Show slides as a PDF inside the app: swipe to move. Android does not let another app control PowerPoint.','اعرض الشرائح كملف PDF داخل التطبيق: اسحب للتنقل. لا يسمح Android لتطبيق آخر بالتحكم في PowerPoint.'],
 [null,'Keep the app open on the screen during the lecture. If you leave it, the phones can lose the connection.','أبقِ التطبيق مفتوحاً على الشاشة أثناء المحاضرة. إذا خرجت منه فقد تفقد الهواتف الاتصال.']]),
lesson('7-6',3,null,'Live Quiz PRO on a Mac','برنامج Live Quiz PRO على Mac','The Mac version does what the Windows version does. The picture is a drawing.','نسخة Mac تعمل ما تعمله نسخة Windows. الصورة رسم توضيحي.',[
 ['#m1','Open the dmg file and drag Live Quiz PRO to Applications.','افتح ملف dmg واسحب Live Quiz PRO إلى Applications.'],
 ['#m2','The first start is refused because there is no paid Apple signature. If the file came from the original source, open System Settings, “Privacy & Security”, and press “Open Anyway”.','يُرفض التشغيل الأول لعدم وجود توقيع مدفوع من Apple. إذا كان الملف من مصدره الأصلي فافتح System Settings ثم Privacy & Security واضغط Open Anyway.'],
 ['#m3','This icon in the menu bar opens the presenter screen, your files, or closes the program.','هذه الأيقونة في شريط القوائم تفتح شاشة المحاضر أو ملفاتك أو تغلق البرنامج.'],
 ['#m4','The Mac asks once for permission to use PowerPoint, and once for your browser. Press OK.','يطلب Mac الإذن مرة لاستخدام PowerPoint ومرة للمتصفح. اضغط OK.'],
 ['#m5','If you refused, open System Settings, “Privacy & Security”, “Automation”, and switch on PowerPoint under Live Quiz PRO.','إذا رفضت فافتح System Settings ثم Privacy & Security ثم Automation وفعّل PowerPoint تحت Live Quiz PRO.'],
 ['#m6','Control+Option+Q moves between the slides and the quiz. Control+Option+W copies the slide to the whiteboard.','Control+Option+Q ينقلك بين الشرائح والأسئلة. وControl+Option+W ينسخ الشريحة إلى السبورة.'],
 [null,'Questions and results are in the “Live Quiz PRO” folder in your home folder. A new version keeps them.','الأسئلة والنتائج في مجلد Live Quiz PRO داخل مجلدك الشخصي، وتبقى عند تثبيت إصدار جديد.']])]}];

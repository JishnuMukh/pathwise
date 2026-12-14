/* Pathwise data: symptoms, conditions, cost items and price sources. */
const REG={head:'Head & neck',chest:'Chest',abdomen:'Abdomen',back:'Back & spine',arms:'Arms & hands',legs:'Legs & knees',skin:'Skin & whole body'};
const SET={pcp:'Primary care',uc:'Urgent care',er:'Emergency room'};

const SY=`headache|Headache|head|||head ache migraine
thunderclap|Sudden, worst-ever headache|head|call|A sudden "worst ever" headache can mean bleeding in the brain.|thunderclap
fever|Fever|skin,head,chest|||temperature hot
chills|Chills|skin|||shivering
stiffneck|Stiff neck|head
sorethroat|Sore throat|head|||throat swallow
congestion|Stuffy or runny nose|head|||nose sinus cold
earpain|Ear pain|head|||earache
facepressure|Facial pressure|head|||sinus cheeks
swollenglands|Swollen neck glands|head|||lymph nodes
lightsens|Light sensitivity|head
vision|Vision changes|head|||blurry eyes
dizziness|Dizziness|head|||lightheaded faint fainted vertigo
headinjury|Recent head injury|head|||hit head concussion
facedroop|Face drooping or slurred speech|head|call|Face drooping, arm weakness or slurred speech are stroke signs. Note the time they started.|stroke
confusion|New confusion|head|call|New confusion needs emergency evaluation.|disoriented
chestpain|Chest pain or tightness|chest|||chest
chestradiate|Chest pressure spreading to arm, jaw or back|chest|call|Chest pressure that spreads to the arm, jaw or back can be a heart attack.|heart attack
sob|Shortness of breath|chest|||breathless winded breathing
severesob|Struggling to breathe|chest,skin|call|Struggling to breathe is an emergency.|can't breathe cant breathe cannot breathe choking
cough|Cough|chest,head
sputum|Coughing up mucus|chest|||phlegm
wheeze|Wheezing|chest|||asthma
palpitations|Racing or pounding heart|chest|||heart rate fluttering
heartburn|Burning behind breastbone|chest,abdomen|||heartburn reflux acid
painbreath|Pain with deep breaths|chest
bloodcough|Coughing up blood|chest|today|Coughing up blood needs prompt evaluation.
abpain|Belly pain|abdomen|||stomach ache cramps tummy
rlq|Pain in lower right belly|abdomen|||appendix
nausea|Nausea|abdomen,head|||queasy sick
vomiting|Vomiting|abdomen|||throwing up puke
diarrhea|Diarrhea|abdomen
constipation|Constipation|abdomen
bloating|Bloating or gas|abdomen
appetite|Loss of appetite|abdomen
burnurine|Burning when peeing|abdomen|||urination urine uti bladder infection
frequrine|Peeing more often|abdomen|||urination urine
flankpain|Pain in side or flank|abdomen,back|||kidney
bloodstool|Black or bloody stool|abdomen|er|Black or bloody stool can mean internal bleeding and should be checked in an ER today.
rigid|Severe pain with a hard belly|abdomen|call|A hard, very tender belly can mean a burst organ or blockage.
lowback|Lower back pain|back|||backache spine
upperback|Neck or upper back pain|back,head|||neck
stiffness|Stiffness|back,legs,arms
sciatica|Pain shooting down a leg|back,legs|||nerve
numbleg|Numbness or tingling in legs|back,legs
bladderloss|Loss of bladder control or numb groin|back|call|New loss of bladder or bowel control with back pain needs emergency care.
shoulderpain|Shoulder pain|arms
elbowpain|Elbow pain|arms
wristpain|Wrist pain|arms|||hand
handnumb|Numb or tingling fingers|arms|||hand
weakarm|Sudden weakness on one side|arms,legs|call|Sudden weakness on one side is a stroke warning sign.
injury|Recent fall or injury|arms,legs,back,chest|||fell accident sports
swelling|Swelling|arms,legs,skin|||swollen
bruising|Bruising|arms,legs,skin
deformity|Limb looks bent after injury|arms,legs|er|A visibly bent limb, or bone through the skin, needs emergency care.|broken fracture
kneepain|Knee pain|legs
anklepain|Ankle pain|legs|||foot
heelpain|Heel pain in the morning|legs|||foot
calfpain|Calf pain|legs
legswelling|One leg swollen, warm and red|legs|er|A swollen, warm, red leg can be a blood clot and should be checked in an ER today.|clot
cantbear|Can't put weight on it|legs
popping|Popping or locking joint|legs,arms
jointred|Hot, red, swollen joint|legs,arms|||toe
rash|Rash|skin|||skin spots
itching|Itching|skin|||itchy
hives|Hives or welts|skin|||allergy
bandrash|Painful one-sided rash|skin|||shingles
blister|Blisters|skin
spreadred|Red, warm, spreading skin|skin|||infection
woundpus|Wound with pus|skin|||cut infection
lipswell|Swelling of lips, tongue or throat|skin,head|call|Swelling of the lips, tongue or throat can block your airway.|allergy anaphylaxis
fatigue|Fatigue|skin|||tired exhausted
bodyaches|Body aches|skin|||sore muscles
weightloss|Unexplained weight loss|skin`.split('\n').map(l=>{const[id,n,r,lv,msg,kw]=l.split('|');return{id,n,r:r.split(','),lv:lv||'',msg:msg||'',kw:kw||''}});
const SYM=Object.fromEntries(SY.map(s=>[s.id,s]));

const HOSP={n:'Hospital stay if admitted, per day',r:[1972,4744],s:'kff-day'};
const CO=[
{id:'tension',n:'Tension headache',r:['head'],s:['headache','upperback','fatigue'],care:'pcp',ab:'A dull, band-like ache, often tied to stress, posture, screen time or poor sleep.',ex:'Most ease within a few hours. Frequent ones are worth a primary care visit.',now:'Rest, water, an over-the-counter pain reliever as labeled, and a break from screens.',x:['otc']},
{id:'migraine',n:'Migraine',r:['head'],s:['headache','lightsens','nausea','vision','dizziness'],care:'pcp',chr:1,sp:'Neurology',spq:'neurologist',spk:'neuro',ab:'Throbbing, often one-sided head pain with light sensitivity or nausea. Some people see a visual aura first.',ex:'Attacks last 4 to 72 hours. A doctor can prescribe medicine that stops or prevents them.',now:'Lie down in a dark, quiet room and take your usual pain reliever early.',x:['suma']},
{id:'sinus',n:'Sinus infection',r:['head'],s:['facepressure','congestion','headache','fever'],care:'pcp',sp:'ENT',spq:'ENT doctor',spk:'otolaryng|ent',ab:'Pressure around the eyes and cheeks with congestion, usually after a cold.',ex:'Most are viral and clear in 7 to 10 days. Antibiotics help only if it lasts longer or gets worse.',now:'Saline rinses, steam, fluids and a decongestant as labeled.',x:['otc']},
{id:'cold',n:'Common cold',r:['head','chest'],s:['congestion','sorethroat','cough','fatigue'],care:'pcp',ab:'A viral infection of the nose and throat.',ex:'Peaks in 2 to 3 days and fades over 7 to 10.',now:'Rest, fluids, honey for cough (not for babies under 1) and OTC symptom relief.',x:['otc']},
{id:'flu',n:'Flu or COVID-19',r:['head','chest','skin'],s:['fever','bodyaches','chills','cough','fatigue','sorethroat'],care:'uc',ab:'A viral illness with sudden fever, aches and exhaustion.',ex:'Antivirals work best within 48 hours of the first symptoms. Most people recover in 1 to 2 weeks.',now:'Rest, fluids and a fever reducer as labeled. Test at home if you can.',t:['flu'],x:['osel']},
{id:'strep',n:'Strep throat',r:['head'],s:['sorethroat','fever','swollenglands','headache'],care:'uc',ab:'A bacterial throat infection: a sudden sore throat and fever, usually without a cough or runny nose.',ex:'A rapid swab gives an answer in minutes. Antibiotics shorten it and prevent complications.',now:'Warm drinks, lozenges and a pain reliever until you are seen.',t:['strep'],x:['abx']},
{id:'ear',n:'Ear infection',r:['head'],s:['earpain','fever','congestion'],care:'uc',ab:'Fluid and infection behind the eardrum, often after a cold.',ex:'Many clear on their own in 2 to 3 days. A clinician looks in the ear and decides on antibiotics.',now:'A pain reliever as labeled and a warm compress.',x:['abx']},
{id:'mening',n:'Meningitis',r:['head'],s:['fever','stiffneck','headache','lightsens','confusion'],care:'er',ab:'Inflammation of the lining around the brain and spinal cord. Rare, but serious.',ex:'Needs emergency testing and IV treatment the same day.',now:'Go to an emergency room now.',t:['labs','ct'],x:['ivm'],m:[HOSP]},
{id:'concussion',n:'Concussion',r:['head'],s:['headinjury','headache','dizziness','nausea','confusion'],care:'uc',ab:'A brain injury from a blow or jolt, even without passing out.',ex:'Most recover in days to weeks with rest. Repeated vomiting, confusion or a worsening headache need an ER.',now:'Rest your brain and body. No driving or sports until cleared.',x:['otc'],m:[{n:'CT scan if warning signs (ER)',r:[1200,5325],s:'cov-ct,uch'}]},
{id:'stroke',n:'Stroke',r:['head','arms'],s:['facedroop','weakarm','confusion','vision','dizziness'],care:'er',sp:'Neurology',spk:'neuro',ab:'Blocked or bleeding blood flow to part of the brain. Every minute matters.',ex:'Clot-dissolving treatment works only within hours of the first symptoms.',now:'Call 911 and note the time symptoms started.',t:['ct','labs','ecg'],x:['ivm'],m:[HOSP]},
{id:'sah',n:'Bleeding around the brain',r:['head'],s:['thunderclap','headache','stiffneck','vomiting','confusion','lightsens'],care:'er',sp:'Neurosurgery',spq:'neurosurgeon',spk:'neuro',ab:'A subarachnoid hemorrhage: bleeding over the brain\u2019s surface, often from a burst aneurysm. The classic sign is a sudden, explosive headache that peaks within a minute.',ex:'Needs an emergency CT scan, and sometimes a spinal tap, right away.',now:'Call 911. Don\u2019t take blood thinners or drive yourself.',t:['ct','labs'],x:['ivm'],m:[HOSP]},
{id:'heart',n:'Heart attack or angina',r:['chest','arms'],s:['chestradiate','chestpain','sob','nausea','palpitations','dizziness'],care:'er',sp:'Cardiology',spq:'cardiologist',spk:'cardio',ab:'Reduced blood flow to the heart muscle: pressure or squeezing that can spread to the arm, jaw or back.',ex:'The ER runs an ECG and blood tests within minutes.',now:'Call 911. The dispatcher may tell you to chew an aspirin.',t:['ecg','labs','xray'],x:['ivm'],m:[{n:'Heart stent procedure if needed',r:[11000,41000],s:'ch-stent'}]},
{id:'gerd',n:'Acid reflux (GERD)',r:['chest','abdomen'],s:['heartburn','chestpain','cough','bloating'],care:'pcp',chr:1,sp:'Gastroenterology',spq:'gastroenterologist',spk:'gastro',ab:'Stomach acid rising into the esophagus, burning behind the breastbone after meals or when lying down.',ex:'Usually managed with diet changes and acid-reducing medicine.',now:'Smaller meals, nothing within 3 hours of bed, OTC antacids.',x:['otc']},
{id:'chestwall',n:'Chest wall strain',r:['chest'],s:['painbreath','chestpain','injury'],care:'pcp',ab:'A strained muscle or irritated rib cartilage. The pain changes when you move or press on it.',ex:'Heals in 1 to 3 weeks.',now:'Rest, ice or heat, and an OTC pain reliever.',t:['xray'],x:['otc']},
{id:'pneu',n:'Pneumonia',r:['chest'],s:['cough','fever','sputum','sob','chills','painbreath'],care:'uc',sp:'Pulmonology',spq:'pulmonologist',spk:'pulmo|respir',ab:'A lung infection that fills air sacs with fluid.',ex:'Confirmed with a chest X-ray. Most people are treated at home with antibiotics.',now:'Get seen today if breathing is harder or the fever is high.',t:['xray','labs'],x:['abx']},
{id:'bronch',n:'Acute bronchitis',r:['chest'],s:['cough','sputum','wheeze','fatigue'],care:'pcp',ab:'Irritated airways after a cold. The cough can linger for 3 weeks.',ex:'Usually viral, so antibiotics don’t help.',now:'Fluids, honey, a humidifier, and no smoke.',x:['otc']},
{id:'asthma',n:'Asthma flare',r:['chest'],s:['wheeze','sob','cough'],care:'uc',chr:1,sp:'Pulmonology',spq:'pulmonologist',spk:'pulmo|respir',ab:'Airways tighten and swell, making it harder to breathe.',ex:'A breathing treatment usually helps within minutes. You may leave with an inhaler or steroid.',now:'Use your rescue inhaler as prescribed. Go to an ER if it isn’t helping.',x:['neb','inhaler']},
{id:'pe',n:'Blood clot in the lung',r:['chest','legs'],s:['sob','painbreath','palpitations','legswelling','bloodcough'],care:'er',ab:'A pulmonary embolism: a clot, often from the leg, that blocks blood flow in the lungs.',ex:'Diagnosed with a CT scan and treated with blood thinners.',now:'Go to an emergency room now.',t:['ct','labs','ecg'],x:['anticoag'],m:[HOSP]},
{id:'panic',n:'Panic attack',r:['chest'],s:['palpitations','sob','dizziness','chestpain'],care:'pcp',sp:'Mental health',spq:'mental health clinic',spk:'psych',ab:'A sudden surge of fear with a racing heart and breathlessness that peaks within minutes.',ex:'Not dangerous, but frightening. If it’s your first episode, a heart cause should be ruled out first.',now:'Slow your breathing: in for 4, out for 6.',t:['ecg']},
{id:'appy',n:'Appendicitis',r:['abdomen'],s:['rlq','abpain','appetite','nausea','fever','vomiting'],care:'er',sp:'General surgery',spq:'general surgeon',spk:'surg',ab:'An inflamed appendix. Pain often starts near the navel and moves to the lower right.',ex:'Diagnosed with an exam, bloodwork and imaging. It usually needs surgery.',now:'Don’t eat or drink. Go to an ER.',t:['labs','ct'],x:['ivm'],m:[{n:'Appendix surgery if confirmed',r:[10000,35000],s:'bc-app'}]},
{id:'perit',n:'Burst organ or abdominal infection',r:['abdomen'],s:['rigid','abpain','fever','vomiting','rlq'],care:'er',sp:'General surgery',spq:'general surgeon',spk:'surg',ab:'Peritonitis: infection of the belly lining, often from a burst appendix or ulcer. The belly becomes hard and very painful to touch or move.',ex:'Usually needs emergency imaging, IV antibiotics and surgery.',now:'Call 911 or go to an ER now. Don\u2019t eat or drink.',t:['labs','ct'],x:['ivm'],m:[HOSP]},
{id:'gastro',n:'Stomach bug',r:['abdomen'],s:['vomiting','diarrhea','nausea','abpain','fever'],care:'pcp',ab:'A viral or food-related gut infection.',ex:'Usually passes in 1 to 3 days. Watch for signs of dehydration.',now:'Small sips of fluids with electrolytes, and bland food when you can.',x:['otc'],m:[{n:'IV fluids if dehydrated (urgent care)',r:[80,400],s:'afc,fm'}]},
{id:'uti',n:'Urinary tract infection',r:['abdomen'],s:['burnurine','frequrine','abpain'],care:'uc',sp:'Urology',spq:'urologist',spk:'urolog',ab:'Bacteria in the bladder.',ex:'A quick urine test confirms it, and antibiotics clear it in days.',now:'Drink water and get seen within a day or two.',t:['ua'],x:['abx']},
{id:'stone',n:'Kidney stone',r:['abdomen','back'],s:['flankpain','vomiting','nausea','burnurine','abpain'],care:'uc',sp:'Urology',spq:'urologist',spk:'urolog',ab:'A small crystal passing from the kidney, causing waves of severe side or back pain.',ex:'Many pass on their own within days to weeks. Imaging shows the size.',now:'Drink fluids. Fever with this pain needs an ER.',t:['ua','ct'],x:['ivm']},
{id:'ibs',n:'Irritable bowel syndrome',r:['abdomen'],s:['bloating','abpain','diarrhea','constipation'],care:'pcp',chr:1,sp:'Gastroenterology',spq:'gastroenterologist',spk:'gastro',ab:'A long-term gut sensitivity with cramping and changing bowel habits.',ex:'Managed with diet changes, fiber and sometimes medicine.',now:'Track trigger foods and keep meals regular.',t:['labs']},
{id:'gall',n:'Gallbladder attack',r:['abdomen'],s:['abpain','nausea','vomiting','bloating'],care:'uc',sp:'General surgery',spq:'general surgeon',spk:'surg',ab:'Gallstones blocking bile flow, often after a fatty meal, with pain in the upper right belly.',ex:'An ultrasound confirms it. Repeat attacks may lead to gallbladder removal.',now:'Fever or yellowing skin with this pain needs an ER.',t:['us','labs'],x:['otc']},
{id:'gibleed',n:'Bleeding in the gut',r:['abdomen'],s:['bloodstool','abpain','dizziness','fatigue'],care:'er',sp:'Gastroenterology',spk:'gastro',ab:'Bleeding somewhere in the stomach or intestines.',ex:'Needs bloodwork and often a scope.',now:'Go to an emergency room.',t:['labs'],x:['ivm'],m:[HOSP]},
{id:'lbs',n:'Lower back strain',r:['back'],s:['lowback','stiffness','injury'],care:'pcp',sp:'Physical therapy',spq:'physical therapist',spk:'physio',ab:'Overworked or strained back muscles, the most common cause of back pain.',ex:'Most improve within 2 to 6 weeks. Imaging usually isn’t needed.',now:'Keep moving gently, use heat and an OTC pain reliever.',x:['otc','pt']},
{id:'sci',n:'Sciatica',r:['back','legs'],s:['sciatica','lowback','numbleg'],care:'pcp',sp:'Orthopedics',spq:'orthopedic spine doctor',spk:'orthop',ab:'A pinched nerve in the lower spine sending pain down one leg.',ex:'Often improves in 4 to 6 weeks. An MRI is only for weakness or no improvement.',now:'Gentle walking and stretching. Avoid long stretches of sitting.',x:['pred','pt'],m:[{n:'MRI if not improving',r:[350,2500],s:'bc-mri'}]},
{id:'neck',n:'Neck strain',r:['back','head'],s:['upperback','stiffness','headache'],care:'pcp',ab:'Tight or strained neck muscles, often from posture or sleeping position.',ex:'Usually eases within a week or two.',now:'Heat, gentle range-of-motion and a higher screen.',x:['otc']},
{id:'cauda',n:'Cauda equina syndrome',r:['back'],s:['bladderloss','numbleg','lowback','sciatica'],care:'er',sp:'Neurosurgery',spq:'neurosurgeon',spk:'neuro',ab:'Severe squeezing of the nerve bundle at the base of the spine. Rare, but urgent.',ex:'Needs an emergency MRI and often surgery within hours.',now:'Go to an emergency room now.',t:['mri'],m:[{n:'Spine decompression surgery (national range; can run higher)',r:[8800,19600],s:'nch-spine'}]},
{id:'pyelo',n:'Kidney infection',r:['back','abdomen'],s:['flankpain','fever','chills','burnurine','vomiting'],care:'uc',sp:'Urology',spq:'urologist',spk:'urolog',ab:'A urinary infection that has spread to the kidney.',ex:'Needs antibiotics promptly. Vomiting or a very high fever may mean IV treatment.',now:'Get seen today.',t:['ua','labs'],x:['abx']},
{id:'carpal',n:'Carpal tunnel syndrome',r:['arms'],s:['handnumb','wristpain'],care:'pcp',chr:1,sp:'Hand specialist',spq:'hand specialist orthopedic',spk:'orthop|hand',ab:'A squeezed nerve at the wrist: numb, tingling thumb and fingers, often worse at night.',ex:'Wrist splints and activity changes help most people.',now:'Wear a neutral wrist splint at night.',x:['splint']},
{id:'wrist',n:'Wrist sprain or fracture',r:['arms'],s:['wristpain','injury','swelling','bruising','deformity'],care:'uc',sp:'Orthopedics',spq:'orthopedic doctor',spk:'orthop',ab:'Usually from a fall onto an outstretched hand.',ex:'An X-ray tells a sprain from a break. Breaks get a splint and orthopedic follow-up.',now:'Ice, elevate and avoid using it until it’s checked.',t:['xray'],x:['splint']},
{id:'elbow',n:'Tennis elbow',r:['arms'],s:['elbowpain','stiffness'],care:'pcp',chr:1,sp:'Orthopedics',spq:'orthopedic doctor',spk:'orthop',ab:'Overuse strain of the tendons on the outside of the elbow.',ex:'Improves over weeks to months with rest and exercises.',now:'Rest from gripping tasks. A forearm strap can help.',x:['otc','pt']},
{id:'rotator',n:'Rotator cuff injury',r:['arms','back'],s:['shoulderpain','injury','stiffness'],care:'pcp',sp:'Orthopedics',spq:'orthopedic doctor',spk:'orthop',ab:'Strain or tear of the shoulder tendons, often painful when lifting the arm overhead.',ex:'Physical therapy fixes most. Larger tears may need imaging.',now:'Avoid overhead lifting and ice after activity.',t:['xray'],x:['pt'],m:[{n:'MRI if a tear is suspected',r:[350,2500],s:'bc-mri'}]},
{id:'knee',n:'Knee sprain or ligament tear',r:['legs'],s:['kneepain','injury','swelling','popping','cantbear'],care:'uc',sp:'Orthopedics',spq:'orthopedic doctor',spk:'orthop',ab:'A twisting injury can stretch or tear knee ligaments or cartilage.',ex:'An X-ray rules out a break. An MRI may follow for a suspected tear.',now:'Rest, ice, compression and elevation.',t:['xray'],x:['splint'],m:[{n:'MRI if a tear is suspected',r:[350,2500],s:'bc-mri'}]},
{id:'ankle',n:'Ankle sprain',r:['legs'],s:['anklepain','swelling','bruising','injury','cantbear'],care:'uc',sp:'Orthopedics',spq:'orthopedic doctor',spk:'orthop',ab:'Stretched ligaments from rolling the ankle.',ex:'If you can’t take 4 steps, an X-ray checks for a break. Mild sprains heal in 2 to 4 weeks.',now:'Rest, ice, compression and elevation.',t:['xray'],x:['splint']},
{id:'legfx',n:'Broken leg or ankle',r:['legs'],s:['deformity','cantbear','injury','swelling','bruising'],care:'er',sp:'Orthopedics',spq:'orthopedic doctor',spk:'orthop',ab:'A fracture of the leg or ankle bones, usually from a fall, twist or impact.',ex:'X-rays confirm it. Many are splinted and followed up by an orthopedist; some need surgery.',now:'Keep it still and elevated, ice it, and don\u2019t put weight on it.',t:['xray'],x:['splint'],m:[HOSP]},
{id:'dvt',n:'Deep vein clot (DVT)',r:['legs'],s:['legswelling','calfpain','swelling'],care:'er',sp:'Vascular',spq:'vascular specialist',spk:'vascul',ab:'A blood clot in a deep leg vein.',ex:'A leg ultrasound confirms it, and blood thinners treat it.',now:'Get seen today. Shortness of breath means call 911.',t:['us','labs'],x:['anticoag']},
{id:'gout',n:'Gout flare',r:['legs','arms'],s:['jointred','swelling','anklepain','kneepain'],care:'uc',chr:1,sp:'Rheumatology',spq:'rheumatologist',spk:'rheum',ab:'Uric acid crystals in a joint: sudden, intense pain, often in the big toe.',ex:'Medicine calms a flare in days. A hot joint with fever needs same-day care to rule out infection.',now:'Rest and elevate it, and skip alcohol.',t:['labs'],x:['colch']},
{id:'plantar',n:'Plantar fasciitis',r:['legs'],s:['heelpain'],care:'pcp',chr:1,sp:'Podiatry',spq:'podiatrist',spk:'podiat',ab:'Irritated tissue under the foot: sharp heel pain with the first steps in the morning.',ex:'Improves over weeks to months with stretching and supportive shoes.',now:'Calf and foot stretches, and avoid going barefoot.',x:['otc']},
{id:'oa',n:'Knee osteoarthritis',r:['legs'],s:['kneepain','stiffness','popping','swelling'],care:'pcp',chr:1,sp:'Orthopedics',spq:'orthopedic doctor',spk:'orthop',ab:'Wear of the joint cartilage, with stiffness and aching after activity.',ex:'Managed with exercise, weight control and pain relief.',now:'Low-impact activity like cycling or swimming.',t:['xray'],x:['otc','pt']},
{id:'derm',n:'Contact dermatitis',r:['skin'],s:['rash','itching','blister'],care:'pcp',sp:'Dermatology',spq:'dermatologist',spk:'derma',ab:'A skin reaction to something it touched, like soap, metal or plants.',ex:'Clears in 2 to 4 weeks once the trigger is avoided.',now:'Wash the area, avoid the trigger and use OTC hydrocortisone.',x:['cream']},
{id:'hives',n:'Hives',r:['skin'],s:['hives','itching','rash'],care:'pcp',sp:'Allergy',spq:'allergist',spk:'allerg',ab:'Raised, itchy welts from an allergic reaction or an infection.',ex:'Usually fade within hours to days.',now:'A non-drowsy antihistamine. Swelling of the lips or throat means call 911.',x:['otc']},
{id:'ana',n:'Severe allergic reaction',r:['skin'],s:['lipswell','hives','severesob','dizziness','vomiting'],care:'er',sp:'Allergy',spq:'allergist',spk:'allerg',ab:'Anaphylaxis: a whole-body allergic reaction that can close the airway.',ex:'Treated with epinephrine and several hours of observation.',now:'Use an epinephrine auto-injector if you have one, and call 911.',x:['ivm'],m:[{n:'Epinephrine auto-injectors, 2-pack',r:[143,459],s:'sc-epi,grx-epi'}]},
{id:'cell',n:'Cellulitis',r:['skin','legs'],s:['spreadred','swelling','fever','woundpus'],care:'uc',ab:'A bacterial infection spreading under the skin.',ex:'Oral antibiotics usually work. Fast spread or a high fever may need IV treatment.',now:'Outline the redness with a pen to track any spread.',x:['abx']},
{id:'shingles',n:'Shingles',r:['skin'],s:['bandrash','blister','rash','itching'],care:'pcp',sp:'Dermatology',spq:'dermatologist',spk:'derma',ab:'The chickenpox virus waking up, causing a painful band of blisters on one side.',ex:'Antivirals work best within 3 days of the rash appearing.',now:'Keep it covered and see a doctor soon, especially if it’s near the eye.',x:['valacy']},
{id:'thy',n:'Thyroid or blood-count problem',r:['skin'],s:['fatigue','weightloss','palpitations'],care:'pcp',chr:1,sp:'Endocrinology',spq:'endocrinologist',spk:'endocr',ab:'Ongoing tiredness with weight change can come from the thyroid, anemia and other causes.',ex:'Basic bloodwork usually finds the answer.',now:'Book a primary care visit.',t:['labs']}
];
const CM=Object.fromEntries(CO.map(c=>[c.id,c]));

// Cost items, US cash (self-pay) ranges from published sources (see SRC and the Sources list on the page).
// o = clinic / urgent care / imaging-center price, e = hospital emergency room price,
// at = settings that do it on site, ref = referred out (outpatient price) if not on site, rx = pharmacy, s = source keys
const IT={
labs:{n:'Bloodwork',d:'Blood draw and basic panel',o:[40,150],e:[100,374],at:'pcp uc er',s:'solv,uch'},
ua:{n:'Urine test',d:'Urinalysis',o:[30,60],e:[39,91],at:'pcp uc er',s:'solv,uch'},
strep:{n:'Rapid strep test',d:'Throat swab',o:[25,75],e:[103,421],at:'pcp uc er',s:'solv,uchf,uchf2'},
flu:{n:'Flu / COVID test',d:'Nasal swab',o:[25,75],e:[170,251],at:'pcp uc er',s:'solv,uch'},
ecg:{n:'ECG',d:'12-lead heart tracing',o:[54,197],e:[155,308],at:'pcp uc er',s:'mdsave,uch'},
xray:{n:'X-ray',d:'One body area',o:[75,400],e:[210,800],at:'uc er',ref:1,s:'bc-x,uch'},
ct:{n:'CT scan',d:'Contrast scans cost more',o:[300,1000],e:[1200,5325],at:'er',ref:1,s:'cov-ct,uch'},
us:{n:'Ultrasound',d:'One body area',o:[150,450],e:[400,1200],at:'er',ref:1,s:'cov-us'},
mri:{n:'MRI',d:'One body area',o:[350,2500],e:[500,6000],at:'er',ref:1,s:'bc-mri'},
neb:{n:'Breathing treatment',d:'Nebulizer',o:[30,150],e:null,at:'pcp uc er',s:'afc,fm'},
ivm:{n:'IV or injected medicine',d:'Drug cost may be extra',o:[50,100],e:[124,348],at:'uc er',s:'afc,uch'},
splint:{n:'Splint or brace',d:'Fitted on site',o:[75,250],e:[463,523],at:'pcp uc er',s:'fm,chc'},
pt:{n:'Physical therapy',d:'Per session; plans often run several weeks',o:[75,180],e:[75,180],at:'pcp uc er',ref:1,later:1,s:'cov-pt'},
otc:{n:'Over-the-counter medicine',d:'Store brand to name brand, one bottle',o:[2,13],rx:1,otc:1,s:'wmt'},
abx:{n:'Antibiotic',d:'Generic amoxicillin, 21 capsules',o:[9,21],rx:1,s:'grx-amox'},
osel:{n:'Flu antiviral',d:'Generic oseltamivir, 10 capsules',o:[22,54],rx:1,s:'grx-osel'},
valacy:{n:'Shingles antiviral',d:'Generic valacyclovir, one course',o:[27,57],rx:1,s:'val'},
suma:{n:'Migraine medicine',d:'Generic sumatriptan, 9 tablets',o:[16,64],rx:1,s:'grx-suma'},
colch:{n:'Gout medicine',d:'Generic colchicine, 30 tablets',o:[17,81],rx:1,s:'grx-colch'},
pred:{n:'Steroid tablets',d:'Generic prednisone, 10 tablets',o:[3,16],rx:1,s:'sc-pred'},
inhaler:{n:'Rescue inhaler',d:'Generic albuterol',o:[21,101],rx:1,s:'sc-alb'},
cream:{n:'Steroid cream',d:'Generic triamcinolone, 30 g',o:[3,25],rx:1,s:'sc-tri'},
anticoag:{n:'Blood thinner, 1 month',d:'Generic warfarin to brand Eliquis',o:[4,467],rx:1,brand:1,s:'sc-war,grx-eli'}
};
const VIS={pcp:[{n:'Office visit',d:'Doctor’s visit, self-pay',r:[130,300],s:'solv-pcp,ah'}],uc:[{n:'Urgent care visit',d:'Exam and provider fee',r:[125,300],s:'grx-uc'}],er:[{n:'ER facility fee',d:'Moderate visit; state averages',r:[623,3102],s:'hps'},{n:'ER physician fee',d:'Billed separately; moderate to high severity',r:[441,1151],s:'fh'}]};
const SRC={
'solv':['Solv: urgent care costs without insurance (2026)','https://www.solvhealth.com/faq/how-much-does-urgent-care-cost'],
'uch':['UCHealth self-pay hospital prices, 5 Colorado hospitals','https://www.uchealth.org/billing-and-pricing-information/uninsured-patients/'],
'uchf':['UCHealth Harmony freestanding ER price disclosure','https://www.uchealth.org/services/emergency-care/uchealth-emergency-room-harmony-campus/'],
'uchf2':['UCHealth Green Valley Ranch freestanding ER price disclosure','https://www.uchealth.org/services/emergency-care/uchealth-emergency-room-green-valley-ranch/'],
'mdsave':['MDsave: ECG cash prices','https://www.mdsave.com/procedures/electrocardiogram-ekg-with-interpretation/d182ff'],
'bc-x':['BetterCare: X-ray cost','https://bettercare.com/costs/x-ray-cost'],
'cov-ct':['CoveredUSA: CT scan cost 2026','https://coveredusa.org/en/cost/ct-scan'],
'cov-us':['CoveredUSA: ultrasound cost 2026','https://coveredusa.org/en/cost/ultrasound'],
'bc-mri':['BetterCare: MRI cost','https://bettercare.com/costs/mri-cost'],
'afc':['AFC Urgent Care self-pay price list','https://www.afcurgentcare.com/pleasanton/resources/no-insurance-self-pay-pricing'],
'fm':['Free Market Healthcare: urgent care visit cost (2026)','https://freemarkethealthcareblog.com/?p=4293'],
'chc':['ClearHealthCosts: forearm splint price reports','https://clearhealthcosts.com/blog/procedure/29125-apply-forearm-splint/'],
'cov-pt':['CoveredUSA: physical therapy cost 2026','https://coveredusa.org/en/cost/physical-therapy'],
'wmt':['Walmart OTC shelf prices','https://www.walmart.com/c/kp/medication'],
'grx-amox':['GoodRx: amoxicillin without insurance','https://www.goodrx.com/amoxicillin/amoxicillin-cost-without-insurance'],
'grx-osel':['GoodRx: oseltamivir prices','https://www.goodrx.com/tamiflu'],
'val':['Drugs.com: valacyclovir prices','https://www.drugs.com/price-guide/valacyclovir'],
'grx-suma':['GoodRx: sumatriptan prices','https://www.goodrx.com/sumatriptan'],
'grx-colch':['GoodRx: colchicine prices','https://www.goodrx.com/colchicine/medicare-coverage'],
'sc-pred':['SingleCare: prednisone prices','https://www.singlecare.com/blog/prednisone-without-insurance/'],
'sc-alb':['SingleCare: albuterol HFA prices','https://www.singlecare.com/prescription/albuterol-sulfate-hfa'],
'sc-tri':['SingleCare: triamcinolone cream prices','https://www.singlecare.com/prescription/triamcinolone-acetonide'],
'sc-war':['SingleCare: warfarin vs Eliquis','https://www.singlecare.com/blog/eliquis-cost-per-month/'],
'grx-eli':['GoodRx: Eliquis without insurance (2026)','https://www.goodrx.com/eliquis/how-much-eliquis-costs-without-insurance'],
'solv-pcp':['Solv: doctor’s visit without insurance (2026)','https://www.solvhealth.com/health/how-much-does-a-doctor-s-visit-cost-without-insurance'],
'ah':['AdventHealth: primary care cost without insurance','https://www.adventhealth.com/blogs/how-much-does-a-primary-care-visit-cost-without-insurance'],
'grx-uc':['GoodRx: urgent care without insurance','https://www.goodrx.com/health-topic/emergency-care/how-much-is-urgent-care-without-insurance'],
'hps':['Hospital Pricing Specialists via CBS News: ER visit prices by state','https://www.cbsnews.com/pictures/emergency-room-visit-cost-most-expensive-states'],
'fh':['FAIR Health via Becker’s: average ER visit charges','https://www.beckershospitalreview.com/finance/average-charges-for-8-common-procedures-in-emergency-retail-urgent-care-settings'],
'kff-day':['KFF: hospital expenses per inpatient day, 2024','https://www.kff.org/health-costs/state-indicator/expenses-per-inpatient-day/'],
'bc-app':['BetterCare: appendectomy cost','https://bettercare.com/costs/appendectomy-cost'],
'ch-stent':['CostHelper: heart stent cost','https://health.costhelper.com/stents.html'],
'nch-spine':['New Choice Health: spinal surgery cost','https://www.newchoicehealth.com/spinal-surgery/cost'],
'grx-epi':['GoodRx: generic EpiPen prices','https://www.goodrx.com/epinephrine-epipen/generic-epipen-is-still-expensive-heres-how-you-can-save'],
'sc-epi':['SingleCare: generic epinephrine coupon price','https://www.singlecare.com/prescription/epinephrine/epinephrine-coupons'],
'kff-ehbs':['KFF 2026 Employer Health Benefits Survey','https://www.kff.org/health-costs/2026-employer-health-benefits-survey/'],
'kff-rx':['KFF 2026 Employer Health Benefits Survey: prescription drug tiers','https://www.kff.org/health-costs/2026-employer-health-benefits-survey/#tiers-not-exclusively-for-specialty-drugs'],
'solv-ins':['Solv: is urgent care covered by insurance','https://www.solvhealth.com/health/is-urgent-care-covered-by-insurance'],
'hcgov':['HealthCare.gov: 2026 out-of-pocket limit','https://www.healthcare.gov/glossary/out-of-pocket-maximum-limit/'],
'ha':['Wang et al., Health Affairs 2023: cash prices vs negotiated rates (PubMed)','https://pubmed.ncbi.nlm.nih.gov/37011313/']
};


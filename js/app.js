const SECURITY_ANSWER = 'FC58570';
const AUTH = { user: 'admin', pass: (function(){ try{ return localStorage.getItem('mahatta-pass') || 'admin.123'; }catch(e){ return 'admin.123'; } })() };
// كايبقى فالميموري ديال الصفحة فقط (كايتصفر مجرد ما نبيلعو الصفحة) — مرة وحدة
// كايدخل الرمز السري صحيح، مايبقاش يطلبو منو من جديد حتى يبيلع الصفحة.
let adminCodeVerifiedThisSession = false;
let failedAttempts = 0;

function isLoggedIn(){
  try{ return sessionStorage.getItem('mahatta-auth') === 'ok'; }catch(e){ return false; }
}
function showApp(){
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('app').style.display = '';
  initApp();
}
function showLoginFields(msg){
  document.getElementById('loginFields').style.display = '';
  document.getElementById('securityBox').style.display = 'none';
  document.getElementById('resetBox').style.display = 'none';
  document.getElementById('loginSubtitle').textContent = 'داخل باش تكمل';
  const err = document.getElementById('loginError');
  err.textContent = msg || '';
  document.getElementById('loginPass').value = '';
  document.getElementById('loginUser').focus();
}
function showLogin(msg){
  document.getElementById('app').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
  showLoginFields(msg);
}
function tryLogin(){
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value;
  if(u === AUTH.user && p === AUTH.pass){
    failedAttempts = 0;
    try{ sessionStorage.setItem('mahatta-auth', 'ok'); }catch(e){}
    showApp();
  } else {
    failedAttempts++;
    if(failedAttempts >= 3){
      document.getElementById('loginFields').style.display = 'none';
      document.getElementById('securityBox').style.display = '';
      document.getElementById('loginSubtitle').textContent = 'نسيت الرمز السري؟';
      document.getElementById('securityAnswer').value = '';
      document.getElementById('securityError').textContent = '';
      document.getElementById('securityAnswer').focus();
    } else {
      document.getElementById('loginError').textContent = '⚠ اسم المستخدم ولا الرمز السري خاطئين';
      document.getElementById('loginPass').value = '';
    }
  }
}
document.getElementById('loginBtn').addEventListener('click', tryLogin);
document.getElementById('loginPass').addEventListener('keydown', (e)=>{ if(e.key==='Enter') tryLogin(); });
document.getElementById('loginUser').addEventListener('keydown', (e)=>{ if(e.key==='Enter') tryLogin(); });

function checkSecurityAnswer(){
  const a = document.getElementById('securityAnswer').value.trim().toUpperCase();
  if(a === SECURITY_ANSWER){
    failedAttempts = 0;
    document.getElementById('securityBox').style.display = 'none';
    document.getElementById('resetBox').style.display = '';
    document.getElementById('loginSubtitle').textContent = 'بدّل الرمز السري';
    document.getElementById('newPassInput').value = '';
    document.getElementById('newPassConfirm').value = '';
    document.getElementById('resetError').textContent = '';
    document.getElementById('newPassInput').focus();
  } else {
    document.getElementById('securityError').textContent = '⚠ الجواب خاطئ';
    document.getElementById('securityAnswer').value = '';
  }
}
document.getElementById('securityCheckBtn').addEventListener('click', checkSecurityAnswer);
document.getElementById('securityAnswer').addEventListener('keydown', (e)=>{ if(e.key==='Enter') checkSecurityAnswer(); });
document.getElementById('securityBackBtn').addEventListener('click', ()=>{ failedAttempts = 0; showLoginFields(''); });

function confirmNewPass(){
  const p1 = document.getElementById('newPassInput').value;
  const p2 = document.getElementById('newPassConfirm').value;
  if(!p1 || p1.length < 4){
    document.getElementById('resetError').textContent = '⚠ خاص الرمز السري يكون 4 حروف/أرقام ولا كثر';
    return;
  }
  if(p1 !== p2){
    document.getElementById('resetError').textContent = '⚠ الرمزين ماشي متشابهين';
    return;
  }
  try{ localStorage.setItem('mahatta-pass', p1); }catch(e){}
  AUTH.pass = p1;
  document.getElementById('resetBox').style.display = 'none';
  showLoginFields('');
  document.getElementById('loginError').classList.remove('login-error');
  document.getElementById('loginError').classList.add('login-success');
  document.getElementById('loginError').textContent = '✅ تبدل الرمز السري بنجاح، دخل بالرمز الجديد';
}
document.getElementById('resetPassBtn').addEventListener('click', confirmNewPass);
document.getElementById('newPassConfirm').addEventListener('keydown', (e)=>{ if(e.key==='Enter') confirmNewPass(); });

function logout(){
  try{ sessionStorage.removeItem('mahatta-auth'); }catch(e){}
  adminCodeVerifiedThisSession = false;
  showLogin('');
}


const APP = {
  date: new Date().toISOString().slice(0,10),
  data: null,
  historyMonthFilter: '',
  view: 'daily',
  restockDraft: { date: new Date().toISOString().slice(0,10), fuel:'gasoil', tank:'0', quantite:'', note:'' },
  deliveryMonthFilter: '',
};

function loadSettings(){
  const def = { name:'تسيير محطة الوقود', subtitle:'مبيعات المضخات • متابعة المخزون اليومي', logo:'⛽', logoImage:'', bg:'#f6f1e6', bgImage:'', rib:'', address:'', phone:'', patente:'', ifNumber:'', rcNumber:'', stationIce:'' };
  try{
    const raw = localStorage.getItem('mahatta-settings');
    if(raw) return Object.assign(def, JSON.parse(raw));
  }catch(e){}
  return def;
}
function saveSettings(s){
  try{ localStorage.setItem('mahatta-settings', JSON.stringify(s)); }catch(e){}
}
const SETTINGS = loadSettings();
function applySettings(){
  document.title = SETTINGS.name || 'تسيير محطة الوقود';
  document.documentElement.style.setProperty('--bg', SETTINGS.bg || '#f6f1e6');
  if(SETTINGS.bgImage){
    document.body.style.backgroundImage = `linear-gradient(rgba(255,255,255,.45), rgba(255,255,255,.45)), url("${SETTINGS.bgImage}")`;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundRepeat = 'no-repeat';
  } else {
    document.body.style.backgroundImage = '';
    document.body.style.backgroundSize = '';
    document.body.style.backgroundPosition = '';
    document.body.style.backgroundAttachment = '';
    document.body.style.backgroundRepeat = '';
  }
}
applySettings();

const FUEL = {
  gasoil: {label:'مازوت', pumps:3, tanks:2, color:'g', defPrice:9.50, defCap:30000},
  essence: {label:'إيسانس', pumps:2, tanks:1, color:'e', defPrice:11.00, defCap:10000},
};

function blankDay(){
  return {
    date: APP.date,
    employe: {nom:'', shift:'kamil'},
    gasoilPumps: [
      {debut:'',fin:'',prix:9.50,tank:0,note:''},
      {debut:'',fin:'',prix:9.50,tank:0,note:''},
      {debut:'',fin:'',prix:9.50,tank:1,note:''},
    ],
    essencePumps: Array.from({length:2},()=>({debut:'',fin:'',prix:11.00,note:''})),
    gasoilTanks: Array.from({length:2},()=>({stockInitial:'',livraison:'',capacite:30000})),
    essenceTanks: Array.from({length:1},()=>({stockInitial:'',livraison:'',capacite:10000})),
    credits: [],
  };
}

const SHIFT_LABELS = {
  premiere: 'نص النهار الأول (الصباح)',
  deuxieme: 'نص النهار الثاني (العشية)',
  kamil: 'نهار كامل',
};

/* =====================================================================
   ====  نظام تبديل اللغة (عربي / فرنسي) — Système AR / FR  ============
   ===================================================================== */
let currentLang = (function(){ try{ return localStorage.getItem('mahatta-lang') || 'ar'; }catch(e){ return 'ar'; } })();

const I18N_DICT = {
  // ----- Connexion -----
  'تسيير محطة الوقود': 'Gestion Station Carburant',
  'داخل باش تكمل': 'Connectez-vous pour continuer',
  "اسم المستخدم ولا الرمز السري خاطئين": "Nom d'utilisateur ou mot de passe incorrect",
  'اسم المستخدم': "Nom d'utilisateur",
  'نسيتي الرمز السري؟ جاوب على سؤال الأمان باش تقدر تبدل الكود:': 'Mot de passe oublié ? Répondez à la question de sécurité pour le réinitialiser :',
  'رقم بطاقة الهوية': "Numéro de carte d'identité",
  'رجوع لتسجيل الدخول': 'Retour à la connexion',
  'دابا قدر تحط رمز سري جديد:': 'Vous pouvez maintenant définir un nouveau mot de passe :',
  'أكد الرمز السري': 'Confirmer le mot de passe',
  'تأكيد الرمز الجديد': 'Confirmer le nouveau mot de passe',
  'نسيت الرمز السري؟': 'Mot de passe oublié ?',
  'الرمز السري ديال الأدمين': 'Code secret administrateur',
  'الرمز السري الجديد': 'Nouveau mot de passe',
  'الرمز السري': 'Mot de passe',
  'الجواب خاطئ': 'Réponse incorrecte',
  'بدّل الرمز السري': 'Modifier le mot de passe',
  'خاص الرمز السري يكون 4 حروف/أرقام ولا كثر': 'Le mot de passe doit contenir au moins 4 caractères',
  'الرمزين ماشي متشابهين': 'Les mots de passe ne correspondent pas',
  'تبدل الرمز السري بنجاح، دخل بالرمز الجديد': 'Mot de passe modifié avec succès, connectez-vous avec le nouveau',
  'جارٍ تحميل البيانات…': 'Chargement des données…',
  'دخول': 'Connexion',
  'تحقق': 'Vérifier',

  // ----- En-tête / onglets -----
  'خروج': 'Déconnexion',
  'اليوم السابق': 'Jour précédent',
  'اليوم التالي': 'Jour suivant',
  'تم فتح يوم جديد: ': 'Nouveau jour ouvert : ',
  'يوم جديد': 'Nouveau jour',
  'المخزون — السيترنات': 'Stock — Citernes',
  'سجل التوريدات': 'Historique des livraisons',
  'سجل الأيام المحفوظة': 'Journées enregistrées',
  'سجل الأيام': 'Historique',
  'فواتير الزبناء (كريدي)': 'Factures clients (crédit)',
  'فاتورة عامة (بلا علاقة بالكريدي)': 'Facture générale (sans rapport avec le crédit)',
  'فاتورة عامة': 'Facture générale',
  'إعدادات المحطة': 'Paramètres de la station',
  'الإعدادات': 'Paramètres',
  'التوريدات': 'Livraisons',
  'الفواتير': 'Factures',
  'اليوم': 'Jour',

  // ----- Vue journalière -----
  'سعر المازوت': 'Prix Gasoil',
  'سعر الإيسانس': 'Prix Essence',
  'DH / لتر': 'DH / litre',
  'إجمالي مبيعات اليوم': 'Total des ventes du jour',
  'الفلوس الحقيقية (بعد خصم الكريدي)': 'Argent réel (après déduction du crédit)',
  'مازوت مباع': 'Gasoil vendu',
  'إيسانس مباع': 'Essence vendue',
  'مبلغ المازوت / الإيسانس': 'Montant Gasoil / Essence',
  'كريدي غير مؤدى': 'Crédit impayé',
  'غير مؤدى': 'Impayé',
  'الخدام اليوم': "Employé du jour",
  'اسم الخدام': "Nom de l'employé",
  'سمية الخدام': "Nom de l'employé",
  'نوبة العمل': 'Poste de travail',
  'مضخات المازوت (3)': 'Pompes Gasoil (3)',
  'مضخات الإيسانس (2)': 'Pompes Essence (2)',
  'الكريدي (الزبناء)': 'Crédit (Clients)',
  'زيادة زبون': 'Ajouter un client',
  'مجموع الكريدي: ': 'Total crédit : ',
  'حفظ بيانات اليوم': 'Enregistrer les données du jour',
  'مسح هذا اليوم': 'Effacer ce jour',
  'تم مسح الحقول (لم يُحفظ بعد)': 'Champs effacés (non enregistré)',
  'تم حفظ بيانات ': 'Données enregistrées pour ',

  // ----- Postes de travail -----
  'نص النهار الأول (الصباح)': '1ère moitié (matin)',
  'نص النهار الثاني (العشية)': '2ème moitié (après-midi)',
  'نهار كامل': 'Journée complète',

  // ----- Pompes -----
  'تابعة لسيترنة': 'Rattachée à la citerne',
  'ملاحظة/خصم': 'Note/remise',
  'عداد البداية (ل)': 'Compteur début (L)',
  'عداد النهاية (ل)': 'Compteur fin (L)',
  'السعر للتر (DH)': 'Prix au litre (DH)',
  'الكمية: ': 'Quantité : ',
  'المبلغ: ': 'Montant : ',
  'رقم سالب: عداد النهاية أصغر من عداد البداية — تأكد من الأرقام': 'Nombre négatif : le compteur fin est inférieur au compteur début — vérifiez les chiffres',
  'مضخة ': 'Pompe ',
  'سيترنة ': 'Citerne ',
  'السيترنات': 'Citernes',
  'السيترنة': 'Citerne',

  // ----- Citernes / stock -----
  'المخزون في البداية (ل)': 'Stock initial (L)',
  'تعديل يدوي للمخزون': 'Modification manuelle du stock',
  'أوتوماتيك (من رصيد اليوم لي قبل) — التعديل اليدوي (✏️) كيطلب الرمز السري ديال الأدمين': 'Automatique (à partir du solde du jour précédent) — la modification manuelle (✏️) nécessite le code secret administrateur',
  'التوريد اليوم (ل)': 'Livraison du jour (L)',
  'أوتوماتيك (زيدو من واجهة "🚚 التوريدات")': 'Automatique (ajoutez via l\u2019onglet "🚚 Livraisons")',
  'السعة القصوى (ل)': 'Capacité maximale (L)',
  'المخزون المتبقي (أوتوماتيك): ': 'Stock restant (automatique) : ',
  'المخزون': 'Stock',

  // ----- Modales code secret / stock -----
  'دخل الرمز السري باش تكمل. الرمز غادي يبان مخبي (••••) حتى لو كان حد جنبك.': 'Entrez le code secret pour continuer. Il restera masqué (••••) même si quelqu\u2019un est à côté de vous.',
  'إلغاء': 'Annuler',
  'تأكيد': 'Confirmer',
  'الرمز السري غلط.': 'Code secret incorrect.',
  'دخل الرمز السري باش تقدر تبدل المخزون يدويا. الرمز غادي يبان مخبي (••••) حتى لو كان حد جنبك.': 'Entrez le code secret pour modifier le stock manuellement. Il restera masqué (••••) même si quelqu\u2019un est à côté de vous.',
  'دخل الرمز السري باش تقدر تدخل للإعدادات وتبدل فيها.': 'Entrez le code secret pour accéder aux paramètres et les modifier.',
  'تعديل المخزون يدويا': 'Modifier le stock manuellement',
  'دخل المخزون الجديد في البداية (بالليتر). هاد التعديل غادي يبدل الحساب الأوتوماتيكي.': 'Entrez le nouveau stock initial (en litres). Cette modification remplacera le calcul automatique.',
  'خاصك تدخل رقم صحيح': 'Veuillez entrer un nombre valide',
  'واش متأكد بغيتي تبدل المخزون يدويا؟ هاد التعديل غادي يبدل الحساب الأوتوماتيكي.': 'Confirmez-vous vouloir modifier le stock manuellement ? Cette modification remplacera le calcul automatique.',
  'تم تعديل المخزون يدويا': 'Stock modifié manuellement avec succès',

  // ----- Livraisons -----
  'تسجيل توريد جديد': 'Enregistrer une nouvelle livraison',
  'التاريخ: ': 'Date : ',
  'التاريخ': 'Date',
  'نوع الوقود': 'Type de carburant',
  'الكمية الموردة (ل)': 'Quantité livrée (L)',
  'ملاحظة (اختياري)': 'Note (optionnel)',
  'مثلا: اسم المورد': 'Ex : nom du fournisseur',
  'تسجيل التوريد': 'Enregistrer la livraison',
  'كل الأشهر': 'Tous les mois',
  'ما كاين حتى توريد مسجل فهاد الفترة': 'Aucune livraison enregistrée pour cette période',
  'خاصك تدخل تاريخ وكمية صحيحة': 'Veuillez entrer une date et une quantité valides',
  'تعذّر الحفظ': "Échec de l'enregistrement",
  'تم تسجيل التوريد وتحديث المخزون': 'Livraison enregistrée et stock mis à jour',
  'حذف': 'Supprimer',
  'تم حذف التوريد ونقص المخزون': 'Livraison supprimée et stock réduit',
  'مجموع المازوت الموَرَّد: ': 'Total Gasoil livré : ',
  'مجموع الإيسانس الموَرَّد: ': 'Total Essence livré : ',
  'توريدات هاد اليوم': "Livraisons d'aujourd'hui",
  'ما توصلاتش شي توريدات لهاد اليوم': "Aucune livraison reçue aujourd'hui",

  // ----- Crédit / clients -----
  'ما كاين حتى زبون بالكريدي فهاد اليوم': "Aucun client à crédit aujourd'hui",
  'سمية الزبون': 'Nom du client',
  'المبلغ': 'Montant',
  'كاش': 'Espèces',
  'ماخلصش': 'Non payé',
  'خلص': 'Payé',

  // ----- Paramètres -----
  'اسم المحطة / الشركة': 'Nom de la station / société',
  'الوصف الصغير (تحت الاسم)': 'Description courte (sous le nom)',
  'الشعار (Logo)': 'Logo',
  "ولا كتب إيموجي (إلا ما رفعتيش صورة)": "Ou tapez un emoji (si vous n'avez pas mis d'image)",
  'مسح الصورة': "Supprimer l'image",
  'لون خلفية الصفحة': 'Couleur de fond de la page',
  'صورة خلفية للصفحة كاملة (اختياري)': 'Image de fond pour toute la page (optionnel)',
  'بلا صورة': 'Sans image',
  'بغيتي صورة مأخوذة من Google؟ دوز على Google Images، بغيتي الصورة، ضغط بالزر اليمين واختار "حفظ الصورة باسم" (Save image as) باش تسجلها فPC/الهاتف ديالك، من بعد ضغط "Choose File" لفوق وختارها.': 'Vous voulez une image prise sur Google ? Allez sur Google Images, trouvez l\u2019image, clic droit puis « Enregistrer l\u2019image sous » (Save image as) pour la sauvegarder sur votre PC/téléphone, puis cliquez sur « Choose File » ci-dessus et sélectionnez-la.',
  'رقم الحساب البنكي (RIB) — كيبان فالفواتير': 'Numéro de compte bancaire (RIB) — apparaît sur les factures',
  'مثلا: 007 780 0001234567890012 34': 'Ex : 007 780 0001234567890012 34',
  'مثلا: حي بوكدايم زنقة 14 رقم 183، العيون': 'Ex : quartier Boukdaim rue 14 n°183, Laâyoune',
  'العنوان': 'Adresse',
  'الهاتف': 'Téléphone',
  'الباتنتا (Patente)': 'Patente',
  'المعرف الضريبي (I.F N°)': 'Identifiant fiscal (I.F N°)',
  'السجل التجاري (RC N°)': 'Registre de commerce (RC N°)',
  'ICE ديال المحطة/الشركة': 'ICE de la station/société',
  'حفظ الإعدادات': 'Enregistrer les paramètres',
  'مسح': 'Supprimer',

  // ----- Facture générale -----
  'فاتورة جديدة': 'Nouvelle facture',
  'رقم الفاتورة': 'Numéro de facture',
  'الزبون': 'Client',
  'ICE ديال الزبون': 'ICE du client',
  'مثلا: 001234567000089': 'Ex : 001234567000089',
  'طريقة الدفع: ': 'Mode de paiement : ',
  'طريقة الدفع': 'Mode de paiement',
  'نسبة TVA (%)': 'Taux de TVA (%)',
  'زيادة سطر': 'Ajouter une ligne',
  'المجموع بدون TVA: ': 'Total sans TVA : ',
  'المجموع الكلي (TTC): ': 'Total général (TTC) : ',
  'المبلغ بالحروف': 'Montant en lettres',
  'حفظ الفاتورة': 'Enregistrer la facture',
  'خاصك تكتب سمية الزبون': 'Veuillez indiquer le nom du client',
  'خاصك تزيد سطر واحد ولا كثر فالفاتورة': 'Veuillez ajouter au moins une ligne à la facture',
  'تسجلات الفاتورة': 'Facture enregistrée',
  'ماكاين حتى فاتورة عامة محفوظة': 'Aucune facture générale enregistrée',
  'المنتوج / الخدمة': 'Produit / Service',
  'الكمية': 'Quantité',
  'ثمن الوحدة': 'Prix unitaire',
  'واش متأكد بغيتي تمسح هاد الفاتورة نهائيا؟': 'Êtes-vous sûr de vouloir supprimer définitivement cette facture ?',
  'تم حذف الفاتورة': 'Facture supprimée',
  'سطر': 'ligne',
  'نقدا': 'Espèces',
  'صك (شيك)': 'Chèque',
  'تحويل بنكي': 'Virement bancaire',
  'أخرى': 'Autre',

  // ----- Factures clients (crédit) -----
  'قلب على زبون بالسمية...': 'Rechercher un client par nom...',
  'ماكاينش زبناء بكريدي حاليا': 'Aucun client à crédit actuellement',
  'عملية': 'opération(s)',
  'مجموع كلي: ': 'Total général : ',
  'فاتورة — ': 'Facture — ',
  'ICE الزبون: ': 'ICE client : ',
  'بدون TVA: ': 'Sans TVA : ',
  'الكلي (TTC): ': 'Total (TTC) : ',
  'طباعة': 'Imprimer',

  // ----- Historique -----
  'لا توجد أيام محفوظة فهاد الفترة': 'Aucune journée enregistrée pour cette période',
  'تم حذف بيانات يوم ': 'Données supprimées pour le jour ',
  'واش متأكد بغيتي تمسح بيانات يوم ': 'Êtes-vous sûr de vouloir supprimer définitivement les données du ',
  ' نهائيا؟': ' ?',
  'افتح هاد اليوم للتعديل': 'Ouvrir ce jour pour modification',
  'ماكايناش بيانات لهاد اليوم': 'Aucune donnée pour ce jour',
  'تعذّرت قراءة البيانات': 'Échec de lecture des données',

  // ----- Carburants / mois -----
  'مازوط': 'Gasoil',
  'مازوت': 'Gasoil',
  'إيسانس': 'Essence',
  'يناير': 'Janvier', 'فبراير': 'Février', 'مارس': 'Mars', 'أبريل': 'Avril',
  'ماي': 'Mai', 'يونيو': 'Juin', 'يوليوز': 'Juillet', 'غشت': 'Août',
  'شتنبر': 'Septembre', 'أكتوبر': 'Octobre', 'نونبر': 'Novembre', 'دجنبر': 'Décembre',
};

const I18N_KEYS = Object.keys(I18N_DICT).sort((a,b)=> b.length - a.length);

function translateText(str){
  if(currentLang !== 'fr' || !str) return str;
  if(!/[\u0600-\u06FF]/.test(str)) return str;
  let result = str.replace(/(\d)\s?ل(?![\u0600-\u06FF])/g, '$1 L');
  for(let i=0;i<I18N_KEYS.length;i++){
    const key = I18N_KEYS[i];
    if(result.indexOf(key) !== -1){
      result = result.split(key).join(I18N_DICT[key]);
    }
  }
  return result;
}

function walkAndTranslate(root){
  if(!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node){
      const p = node.parentElement;
      if(!p) return NodeFilter.FILTER_REJECT;
      if(p.closest && p.closest('#printInvoiceArea')) return NodeFilter.FILTER_REJECT;
      if(p.tagName==='SCRIPT' || p.tagName==='STYLE') return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  let n;
  while(n = walker.nextNode()) nodes.push(n);
  nodes.forEach(node=>{
    const translated = translateText(node.nodeValue);
    if(translated !== node.nodeValue) node.nodeValue = translated;
  });
  const attrEls = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title]') : [];
  attrEls.forEach(el=>{
    if(el.closest('#printInvoiceArea')) return;
    if(el.hasAttribute('placeholder')){
      const cur = el.getAttribute('placeholder');
      const t = translateText(cur);
      if(t !== cur) el.setAttribute('placeholder', t);
    }
    if(el.hasAttribute('title')){
      const cur = el.getAttribute('title');
      const t = translateText(cur);
      if(t !== cur) el.setAttribute('title', t);
    }
  });
}

let i18nObserver = null;
function applyI18nToDom(root){
  if(currentLang !== 'fr') return;
  if(i18nObserver) i18nObserver.disconnect();
  try{
    walkAndTranslate(root || document.body);
  } finally {
    if(i18nObserver) i18nObserver.observe(document.body, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['placeholder','title']});
  }
}

function applyDocDirection(){
  document.documentElement.lang = currentLang==='fr' ? 'fr' : 'ar';
  document.documentElement.dir = currentLang==='fr' ? 'ltr' : 'rtl';
}

function updateLangToggleButton(){
  const btn = document.getElementById('langToggleBtn');
  if(!btn) return;
  btn.textContent = currentLang==='ar' ? '🇫🇷 Français' : '🇲🇦 العربية';
}

function toggleLang(){
  currentLang = currentLang==='ar' ? 'fr' : 'ar';
  try{ localStorage.setItem('mahatta-lang', currentLang); }catch(e){}
  applyDocDirection();
  updateLangToggleButton();
  const appEl = document.getElementById('app');
  if(isLoggedIn() && appEl && appEl.style.display !== 'none' && APP.data){
    render();
  }
  applyI18nToDom(document.body);
}

let i18nScheduled = false;
function scheduleI18nPass(){
  if(currentLang !== 'fr') return;
  if(i18nScheduled) return;
  i18nScheduled = true;
  requestAnimationFrame(()=>{
    i18nScheduled = false;
    applyI18nToDom(document.body);
  });
}

(function initI18n(){
  applyDocDirection();
  updateLangToggleButton();
  const btn = document.getElementById('langToggleBtn');
  if(btn) btn.addEventListener('click', toggleLang);
  i18nObserver = new MutationObserver(scheduleI18nPass);
  i18nObserver.observe(document.body, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['placeholder','title']});
  applyI18nToDom(document.body);
})();

// stockage local du navigateur (fonctionne quand le fichier est ouvert directement,
// hors de l'environnement Claude.ai — les données restent sur cet appareil/navigateur)
async function safeGet(key){
  try{
    const v = localStorage.getItem(key);
    return v;
  }catch(e){ console.error('storage get failed',e); return null; }
}
async function safeSet(key,value){
  try{
    localStorage.setItem(key, value);
    return true;
  }catch(e){ console.error('storage set failed',e); return null; }
}
async function safeDelete(key){
  try{
    localStorage.removeItem(key);
    return true;
  }catch(e){ console.error('storage delete failed',e); return null; }
}

async function getHistoryList(){
  const raw = await safeGet('jours-liste');
  if(!raw) return [];
  try{ return JSON.parse(raw); }catch(e){ return []; }
}

async function getDeliveries(){
  const raw = await safeGet('toriedat-liste');
  if(!raw) return [];
  try{ return JSON.parse(raw); }catch(e){ return []; }
}
async function saveDeliveries(list){
  return await safeSet('toriedat-liste', JSON.stringify(list));
}
async function createFreshDayWithCarryover(dateVal){
  const fresh = blankDay();
  fresh.date = dateVal;
  const prev = await findPreviousDay(dateVal);
  if(prev){
    const gasoilRestants = (prev.gasoilTanks||[]).map((t,i)=> num(t.stockInitial) + num(t.livraison) - soldByTank(prev.gasoilPumps||[], i));
    const essRestantPrev = (prev.essenceTanks||[]).reduce((s,t)=>s+num(t.stockInitial),0)
      + (prev.essenceTanks||[]).reduce((s,t)=>s+num(t.livraison),0)
      - totalSold(prev.essencePumps||[]);
    const essPerTank = essRestantPrev / fresh.essenceTanks.length;
    fresh.gasoilTanks.forEach((t,i)=>{
      t.stockInitial = gasoilRestants[i] !== undefined ? gasoilRestants[i] : '';
      t.capacite = prev.gasoilTanks && prev.gasoilTanks[i] ? (prev.gasoilTanks[i].capacite || 30000) : 30000;
    });
    fresh.essenceTanks.forEach((t,i)=>{
      t.stockInitial = essPerTank;
      t.capacite = prev.essenceTanks && prev.essenceTanks[i] ? (prev.essenceTanks[i].capacite || 10000) : 10000;
    });
    fresh.gasoilPumps.forEach((p,i)=>{ if(prev.gasoilPumps && prev.gasoilPumps[i]){ p.prix = prev.gasoilPumps[i].prix; p.tank = prev.gasoilPumps[i].tank; p.debut = prev.gasoilPumps[i].fin || ''; } });
    fresh.essencePumps.forEach((p,i)=>{ if(prev.essencePumps && prev.essencePumps[i]){ p.prix = prev.essencePumps[i].prix; p.debut = prev.essencePumps[i].fin || ''; } });
  }
  return fresh;
}

async function addDeliveryToTankLivraison(dateVal, fuelVal, tankVal, quantiteVal){
  const key = 'jour:'+dateVal;
  const raw = await safeGet(key);
  let day;
  if(raw){
    try{ day = JSON.parse(raw); }catch(e){ day = null; }
  }
  if(!day){
    day = await createFreshDayWithCarryover(dateVal);
  }
  const tanks = fuelVal==='gasoil' ? day.gasoilTanks : day.essenceTanks;
  const ti = Number(tankVal) || 0;
  if(tanks[ti]){
    tanks[ti].livraison = num(tanks[ti].livraison) + num(quantiteVal);
  }
  await safeSet(key, JSON.stringify(day));
  let list = await getHistoryList();
  if(!list.includes(dateVal)){
    list.push(dateVal);
    await safeSet('jours-liste', JSON.stringify(list));
  }
  // si الويم المسجل فيه هو الويم المفتوح حاليا، حدّث النسخة فالذاكرة بحال
  if(dateVal === APP.date){
    APP.data = day;
  }
}
async function removeDeliveryFromTankLivraison(dateVal, fuelVal, tankVal, quantiteVal){
  const key = 'jour:'+dateVal;
  const raw = await safeGet(key);
  if(!raw) return; // ماكاينش يوم مسجل بهاد التاريخ، والو نديرو
  let day;
  try{ day = JSON.parse(raw); }catch(e){ return; }
  const tanks = fuelVal==='gasoil' ? day.gasoilTanks : day.essenceTanks;
  const ti = Number(tankVal) || 0;
  if(tanks[ti]){
    tanks[ti].livraison = Math.max(0, num(tanks[ti].livraison) - num(quantiteVal));
  }
  await safeSet(key, JSON.stringify(day));
  if(dateVal === APP.date){
    APP.data = day;
  }
}
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

async function findPreviousDay(beforeDate){
  const list = await getHistoryList();
  const past = list.filter(d => d < beforeDate).sort().reverse();
  if(past.length===0) return null;
  const raw = await safeGet('jour:'+past[0]);
  if(!raw) return null;
  try{ return JSON.parse(raw); }catch(e){ return null; }
}

async function loadDay(date){
  APP.date = date;
  const raw = await safeGet('jour:'+date);
  if(raw){
    try{
      APP.data = JSON.parse(raw);
      if(!APP.data.credits) APP.data.credits = [];
      if(!APP.data.employe) APP.data.employe = {nom:'', shift:'kamil'};
      return;
    }catch(e){}
  }
  // no record yet -> blank day, carry over price/stock from previous day if it exists
  APP.data = await createFreshDayWithCarryover(date);
}

function num(v){ const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : n; }

function pumpSold(p){ return num(p.fin) - num(p.debut); }
function pumpMontant(p){ return pumpSold(p) * num(p.prix); }

function totalSold(pumps){ return pumps.reduce((s,p)=>s+pumpSold(p),0); }
function totalMontant(pumps){ return pumps.reduce((s,p)=>s+pumpMontant(p),0); }
function formatDMY(iso){
  const [y,m,dd] = iso.split('-');
  return `${dd}/${m}/${y}`;
}
function shiftDate(iso, delta){
  const dt = new Date(iso+'T00:00:00');
  dt.setDate(dt.getDate()+delta);
  return dt.toISOString().slice(0,10);
}
function soldByTank(pumps, tankIndex){
  return pumps.filter(p => num(p.tank) === tankIndex).reduce((s,p)=>s+pumpSold(p),0);
}

function fmt(n){ return n.toLocaleString('fr-FR',{maximumFractionDigits:2}); }
function creditTypeLabel(type){
  if(type==='mazot') return '⛽ مازوط';
  if(type==='isans') return '⛽ إيسانس';
  return '💵 كاش';
}
function creditTypeClass(type){
  if(type==='mazot') return 'mazot';
  if(type==='isans') return 'isans';
  return '';
}

function render(){
  const appRoot = document.getElementById('app');
  appRoot.innerHTML = `
    <header>
      <div class="brand">
        <div class="brand-badge">${SETTINGS.logoImage ? `<img src="${SETTINGS.logoImage}" style="width:100%;height:100%;object-fit:cover;border-radius:14px;">` : escapeHtml(SETTINGS.logo || '⛽')}</div>
        <div>
          <h1>${escapeHtml(SETTINGS.name || 'تسيير محطة الوقود')}</h1>
          <p>${escapeHtml(SETTINGS.subtitle || '')}</p>
        </div>
      </div>
      <button class="btn btn-danger" id="logoutBtn" title="خروج" style="margin-inline-start:auto;">🚪 خروج</button>
      ${(APP.view==='daily' || APP.view==='marson') ? `
      <div class="date-box">
        <button class="btn btn-ghost day-nav" id="prevDayBtn" title="اليوم السابق">◀</button>
        <button class="date-display" id="dateDisplayBtn">📅 <span id="dateLabel">${formatDMY(APP.data.date)}</span></button>
        <input lang="fr" dir="ltr" type="date" id="dateInput" value="${APP.data.date}" class="hidden-date-input">
        <button class="btn btn-ghost day-nav" id="nextDayBtn" title="اليوم التالي">▶</button>
        <button class="btn btn-ghost" id="newDayBtn">📄 يوم جديد</button>
      </div>` : ''}
    </header>

    <div class="tabs">
      <button class="tab-btn ${APP.view==='daily'?'active':''}" id="tabDaily">📋 اليوم</button>
      <button class="tab-btn ${APP.view==='marson'?'active':''}" id="tabMarson">📏 المخزون — السيترنات</button>
      <button class="tab-btn ${APP.view==='restock'?'active':''}" id="tabRestock">🚚 التوريدات</button>
      <button class="tab-btn ${APP.view==='history'?'active':''}" id="tabHistory">🗂 سجل الأيام</button>
      <button class="tab-btn ${APP.view==='invoices'?'active':''}" id="tabInvoices">🧾 الفواتير</button>
      <button class="tab-btn ${APP.view==='settings'?'active':''}" id="tabSettings">⚙️ الإعدادات</button>
    </div>

    <div id="viewContainer"></div>
  `;

  document.getElementById('logoutBtn').addEventListener('click', async ()=>{
    await autosaveCurrentDay();
    logout();
  });
  document.getElementById('tabDaily').addEventListener('click', async ()=>{ await autosaveCurrentDay(); APP.view='daily'; render(); });
  document.getElementById('tabMarson').addEventListener('click', async ()=>{ await autosaveCurrentDay(); APP.view='marson'; render(); });
  document.getElementById('tabRestock').addEventListener('click', async ()=>{ await autosaveCurrentDay(); APP.view='restock'; render(); });
  document.getElementById('tabHistory').addEventListener('click', async ()=>{ await autosaveCurrentDay(); APP.view='history'; render(); });
  document.getElementById('tabInvoices').addEventListener('click', async ()=>{ await autosaveCurrentDay(); APP.view='invoices'; render(); });
  document.getElementById('tabSettings').addEventListener('click', async ()=>{
    await autosaveCurrentDay();
    requireAdminCode(()=>{ APP.view='settings'; render(); }, 'دخل الرمز السري باش تقدر تدخل للإعدادات وتبدل فيها.');
  });

  if(APP.view==='daily' || APP.view==='marson'){
    const prevBtn = document.getElementById('prevDayBtn');
    if(prevBtn) prevBtn.addEventListener('click', async ()=>{ await autosaveCurrentDay(); await loadDay(shiftDate(APP.date,-1)); render(); });
    const nextBtn = document.getElementById('nextDayBtn');
    if(nextBtn) nextBtn.addEventListener('click', async ()=>{ await autosaveCurrentDay(); await loadDay(shiftDate(APP.date,1)); render(); });
    const newDayBtn = document.getElementById('newDayBtn');
    if(newDayBtn) newDayBtn.addEventListener('click', async ()=>{
      await autosaveCurrentDay();
      const today = new Date().toISOString().slice(0,10);
      await loadDay(today);
      render();
      flashStatus('تم فتح يوم جديد: '+today);
    });
    const dateInput = document.getElementById('dateInput');
    if(dateInput) dateInput.addEventListener('change', async (e)=>{ await autosaveCurrentDay(); await loadDay(e.target.value); render(); });
    const dateDisplayBtn = document.getElementById('dateDisplayBtn');
    if(dateDisplayBtn) dateDisplayBtn.addEventListener('click', ()=>{
      const el = document.getElementById('dateInput');
      if(el.showPicker){ try{ el.showPicker(); return; }catch(e){} }
      el.focus();
      el.click();
    });
  }

  if(APP.view==='daily'){
    renderDailyView();
  } else if(APP.view==='marson'){
    renderMarsonView();
  } else if(APP.view==='history'){
    renderHistoryPage();
  } else if(APP.view==='invoices'){
    renderInvoicesView();
  } else if(APP.view==='settings'){
    renderSettingsView();
  } else {
    renderRestockView();
  }
}

function renderDailyView(){
  const d = APP.data;
  const totalGasoilL = totalSold(d.gasoilPumps);
  const totalEssenceL = totalSold(d.essencePumps);
  const totalGasoilMAD = totalMontant(d.gasoilPumps);
  const totalEssenceMAD = totalMontant(d.essencePumps);
  const totalMAD = totalGasoilMAD + totalEssenceMAD;

  const credits = d.credits || [];
  const totalCredit = credits.reduce((s,c)=>s+num(c.montant),0);
  const totalCreditUnpaid = credits.filter(c=>!c.paye).reduce((s,c)=>s+num(c.montant),0);
  const totalCashReel = totalMAD - totalCreditUnpaid;

  const app = document.getElementById('viewContainer');
  app.innerHTML = `
    <div class="price-bar">
      <div class="price-card g">
        <div class="pc-lbl"><span class="dot" style="background:var(--gasoil);box-shadow:0 0 8px var(--gasoil)"></span>سعر المازوت</div>
        <div class="pc-input"><input lang="fr" dir="ltr" type="text" inputmode="decimal" id="priceGasoil" value="${d.gasoilPumps[0].prix}"><span class="unit">DH / لتر</span></div>
      </div>
      <div class="price-card e">
        <div class="pc-lbl"><span class="dot" style="background:var(--essence);box-shadow:0 0 8px var(--essence)"></span>سعر الإيسانس</div>
        <div class="pc-input"><input lang="fr" dir="ltr" type="text" inputmode="decimal" id="priceEssence" value="${d.essencePumps[0].prix}"><span class="unit">DH / لتر</span></div>
      </div>
    </div>

    <div class="kpis">
      <div class="kpi total">
        <div class="lbl">إجمالي مبيعات اليوم</div>
        <div class="val" id="kpiTotalMAD">${fmt(totalMAD)} DH</div>
      </div>
      <div class="kpi" style="border-color:rgba(31,143,82,.4);background:linear-gradient(160deg, #edf6f1, var(--panel))">
        <div class="lbl">الفلوس الحقيقية (بعد خصم الكريدي)</div>
        <div class="val" id="kpiCashReel" style="color:var(--essence)">${fmt(totalCashReel)} DH</div>
      </div>
      <div class="kpi gasoil">
        <div class="lbl">مازوت مباع</div>
        <div class="val" id="kpiGasoilL">${fmt(totalGasoilL)} ل</div>
      </div>
      <div class="kpi essence">
        <div class="lbl">إيسانس مباع</div>
        <div class="val" id="kpiEssenceL">${fmt(totalEssenceL)} ل</div>
      </div>
      <div class="kpi">
        <div class="lbl">مبلغ المازوت / الإيسانس</div>
        <div class="val" id="kpiAmounts" style="font-size:16px">${fmt(totalGasoilMAD)} / ${fmt(totalEssenceMAD)} DH</div>
      </div>
      <div class="kpi" style="border-color:rgba(194,58,52,.4)">
        <div class="lbl">كريدي غير مؤدى</div>
        <div class="val" id="kpiCreditUnpaid" style="color:var(--danger)">${fmt(totalCreditUnpaid)} DH</div>
      </div>
    </div>

    <section class="block">
      <div class="block-head"><span class="dot" style="background:var(--gold);box-shadow:0 0 10px var(--gold)"></span><h2>الخدام اليوم</h2></div>
      <div class="pump-card" style="max-width:520px;">
        <div class="field"><label>اسم الخدام</label><input type="text" id="employeNom" value="${escapeHtml((d.employe&&d.employe.nom)||'')}" placeholder="سمية الخدام"></div>
        <div class="field"><label>نوبة العمل</label>
          <select id="employeShift">
            <option value="kamil" ${(!d.employe||d.employe.shift==='kamil')?'selected':''}>${SHIFT_LABELS.kamil}</option>
            <option value="premiere" ${d.employe&&d.employe.shift==='premiere'?'selected':''}>${SHIFT_LABELS.premiere}</option>
            <option value="deuxieme" ${d.employe&&d.employe.shift==='deuxieme'?'selected':''}>${SHIFT_LABELS.deuxieme}</option>
          </select>
        </div>
      </div>
    </section>

    <section class="block">
      <div class="block-head"><span class="dot g"></span><h2>مضخات المازوت (3)</h2></div>
      <div class="pumps-row" id="gasoilPumpsRow"></div>
    </section>

    <section class="block">
      <div class="block-head"><span class="dot e"></span><h2>مضخات الإيسانس (2)</h2></div>
      <div class="pumps-row" id="essencePumpsRow"></div>
    </section>

    <section class="block">
      <div class="block-head"><span class="dot" style="background:var(--danger);box-shadow:0 0 10px var(--danger)"></span><h2>الكريدي (الزبناء)</h2></div>
      <div class="credit-card">
        <div class="credit-list" id="creditList"></div>
        <button class="btn btn-ghost" id="addCreditBtn" style="margin-top:12px">➕ زيادة زبون</button>
        <div class="credit-total">
          <span>مجموع الكريدي: <b>${fmt(totalCredit)} DH</b></span>
          <span>غير مؤدى: <b style="color:var(--danger)">${fmt(totalCreditUnpaid)} DH</b></span>
        </div>
      </div>
    </section>

    <div class="footer-actions">
      <button class="btn btn-gold" id="saveBtn">💾 حفظ بيانات اليوم</button>
      <button class="btn btn-danger" id="clearBtn">🗑 مسح هذا اليوم</button>
    </div>
  `;

  renderPumps('gasoilPumpsRow', d.gasoilPumps, 'gasoil');
  renderPumps('essencePumpsRow', d.essencePumps, 'essence');
  renderCredits('creditList', credits);

  document.getElementById('addCreditBtn').addEventListener('click', ()=>{
    if(!APP.data.credits) APP.data.credits = [];
    APP.data.credits.push({nom:'', montant:'', type:'kach', paye:false});
    render();
    requestAnimationFrame(()=>{
      const rows = document.querySelectorAll('.credit-nom');
      const last = rows[rows.length-1];
      if(last) last.focus();
    });
  });

  document.getElementById('priceGasoil').addEventListener('input', (e)=>{
    d.gasoilPumps.forEach(p=>p.prix = e.target.value);
    autosaveCurrentDay();
    render();
    requestAnimationFrame(()=>{
      const el = document.getElementById('priceGasoil');
      el.focus(); el.setSelectionRange(el.value.length, el.value.length);
    });
  });
  document.getElementById('priceEssence').addEventListener('input', (e)=>{
    d.essencePumps.forEach(p=>p.prix = e.target.value);
    autosaveCurrentDay();
    render();
    requestAnimationFrame(()=>{
      const el = document.getElementById('priceEssence');
      el.focus(); el.setSelectionRange(el.value.length, el.value.length);
    });
  });
  document.getElementById('employeNom').addEventListener('input', (e)=>{
    if(!APP.data.employe) APP.data.employe = {nom:'', shift:'kamil'};
    APP.data.employe.nom = e.target.value;
  });
  document.getElementById('employeShift').addEventListener('change', (e)=>{
    if(!APP.data.employe) APP.data.employe = {nom:'', shift:'kamil'};
    APP.data.employe.shift = e.target.value;
  });
  document.getElementById('saveBtn').addEventListener('click', saveCurrentDay);
  document.getElementById('clearBtn').addEventListener('click', async ()=>{
    APP.data = blankDay();
    APP.data.date = APP.date;
    render();
    flashStatus('تم مسح الحقول (لم يُحفظ بعد)');
  });
}

function renderPumps(containerId, pumps, fuelKey){
  const fuel = FUEL[fuelKey];
  const el = document.getElementById(containerId);
  el.innerHTML = pumps.map((p,i)=>{
    const sold = pumpSold(p);
    const montant = pumpMontant(p);
    const tankSelect = fuel.tanks > 1 ? `
      <div class="field"><label>تابعة لسيترنة</label>
        <select data-fuel="${fuelKey}" data-i="${i}" data-k="tank" class="tank-select">
          ${Array.from({length:fuel.tanks},(_,ti)=>`<option value="${ti}" ${num(p.tank)===ti?'selected':''}>سيترنة ${ti+1}</option>`).join('')}
        </select>
      </div>` : '';
    const isErr = sold < 0;
    return `
    <div class="pump-card">
      <div class="ptitle"><b>مضخة ${fuel.label} ${i+1}</b><input type="text" data-fuel="${fuelKey}" data-i="${i}" data-k="note" value="${escapeHtml(p.note||'')}" placeholder="ملاحظة/خصم" style="flex:1;min-width:80px;max-width:130px;font-size:12px;padding:4px 8px;border-radius:20px;background:var(--panel2);border:1px solid var(--line);color:var(--text);"><span>${fuel.color==='g'?'⛽ مازوت':'⛽ إيسانس'}</span></div>
      <div class="field"><label>عداد البداية (ل)</label><input lang="fr" dir="ltr" type="text" inputmode="decimal" data-fuel="${fuelKey}" data-i="${i}" data-k="debut" value="${p.debut}"></div>
      <div class="field"><label>عداد النهاية (ل)</label><input lang="fr" dir="ltr" type="text" inputmode="decimal" data-fuel="${fuelKey}" data-i="${i}" data-k="fin" value="${p.fin}"></div>
      <div class="field"><label>السعر للتر (DH)</label><input lang="fr" dir="ltr" type="text" inputmode="decimal" data-fuel="${fuelKey}" data-i="${i}" data-k="prix" value="${p.prix}"></div>
      ${tankSelect}
      <div class="pump-result">
        <span>الكمية: <b id="sold-${fuelKey}-${i}" style="${isErr?'color:var(--danger)':''}">${fmt(sold)} ل</b></span>
        <span>المبلغ: <b id="montant-${fuelKey}-${i}" style="color:var(--${isErr?'danger':(fuelKey==='gasoil'?'gasoil':'essence')})">${fmt(montant)} DH</b></span>
      </div>
      <div id="err-${fuelKey}-${i}" style="color:var(--danger);font-size:11.5px;margin-top:6px;${isErr?'':'display:none'}">⚠ رقم سالب: عداد النهاية أصغر من عداد البداية — تأكد من الأرقام</div>
    </div>`;
  }).join('');
  el.querySelectorAll('input').forEach(inp=>{
    inp.addEventListener('input', (e)=>{
      const {fuel, i, k} = e.target.dataset;
      const arr = fuel==='gasoil' ? APP.data.gasoilPumps : APP.data.essencePumps;
      arr[i][k] = e.target.value;
      updatePumpCard(fuel, i);
      updateDailyKPIs();
    });
  });
  el.querySelectorAll('select.tank-select').forEach(sel=>{
    sel.addEventListener('change', (e)=>{
      const {fuel, i, k} = e.target.dataset;
      const arr = fuel==='gasoil' ? APP.data.gasoilPumps : APP.data.essencePumps;
      arr[i][k] = e.target.value;
      render();
    });
  });
}

// يحدّث نتيجة مضخة وحدة (الكمية والمبلغ) بلا ما يعاود يبني الصفحة كاملة
// (هادشي كيمنع الأرقام من "التحرك" فالفوكس ملي كتكتب فالمضخات)
function updatePumpCard(fuelKey, i){
  const arr = fuelKey==='gasoil' ? APP.data.gasoilPumps : APP.data.essencePumps;
  const p = arr[i];
  if(!p) return;
  const sold = pumpSold(p);
  const montant = pumpMontant(p);
  const isErr = sold < 0;
  const soldEl = document.getElementById(`sold-${fuelKey}-${i}`);
  const montantEl = document.getElementById(`montant-${fuelKey}-${i}`);
  const errEl = document.getElementById(`err-${fuelKey}-${i}`);
  if(soldEl){
    soldEl.textContent = fmt(sold)+' ل';
    soldEl.style.color = isErr ? 'var(--danger)' : '';
  }
  if(montantEl){
    montantEl.textContent = fmt(montant)+' DH';
    montantEl.style.color = isErr ? 'var(--danger)' : (fuelKey==='gasoil' ? 'var(--gasoil)' : 'var(--essence)');
  }
  if(errEl){
    errEl.style.display = isErr ? '' : 'none';
  }
}

// يحدّث كارطات KPI فأعلى صفحة اليوم بلا إعادة بناء الصفحة كاملة
function updateDailyKPIs(){
  const d = APP.data;
  if(!d) return;
  const totalGasoilL = totalSold(d.gasoilPumps);
  const totalEssenceL = totalSold(d.essencePumps);
  const totalGasoilMAD = totalMontant(d.gasoilPumps);
  const totalEssenceMAD = totalMontant(d.essencePumps);
  const totalMAD = totalGasoilMAD + totalEssenceMAD;
  const credits = d.credits || [];
  const totalCreditUnpaid = credits.filter(c=>!c.paye).reduce((s,c)=>s+num(c.montant),0);
  const totalCashReel = totalMAD - totalCreditUnpaid;

  const set = (id, text) => { const el = document.getElementById(id); if(el) el.textContent = text; };
  set('kpiTotalMAD', fmt(totalMAD)+' DH');
  set('kpiCashReel', fmt(totalCashReel)+' DH');
  set('kpiGasoilL', fmt(totalGasoilL)+' ل');
  set('kpiEssenceL', fmt(totalEssenceL)+' ل');
  set('kpiAmounts', fmt(totalGasoilMAD)+' / '+fmt(totalEssenceMAD)+' DH');
  set('kpiCreditUnpaid', fmt(totalCreditUnpaid)+' DH');
}

function renderTanks(containerId, tanks, fuelKey, restants){
  const fuel = FUEL[fuelKey];
  const el = document.getElementById(containerId);
  el.innerHTML = tanks.map((t,i)=>{
    const cap = num(t.capacite) || 1;
    const tankRestant = restants[i] || 0;
    const pct = Math.min(100, Math.max(0, (tankRestant/cap)*100));
    return `
    <div class="tank-card">
      <div class="gauge-col">
        <div class="gauge"><div class="fill ${fuel.color}" style="height:${pct}%"></div></div>
        <div class="gauge-pct">${pct.toFixed(0)}%</div>
      </div>
      <div class="tank-info">
        <div class="ttitle"><b>سيترنة ${fuel.label} ${tanks.length>1?(i+1):''}</b></div>
        <div class="tank-fields">
          <div class="field">
            <label>المخزون في البداية (ل)</label>
            <div class="stock-field-row">
              <input lang="fr" dir="ltr" type="text" inputmode="decimal" data-fuel="${fuelKey}" data-i="${i}" data-k="stockInitial" value="${fmt(num(t.stockInitial))}" readonly>
              <button type="button" class="btn-icon-edit edit-stock-btn" data-fuel="${fuelKey}" data-i="${i}" title="تعديل يدوي للمخزون">✏️</button>
            </div>
            <span class="lock-note">🔒 أوتوماتيك (من رصيد اليوم لي قبل) — التعديل اليدوي (✏️) كيطلب الرمز السري ديال الأدمين</span>
          </div>
          <div class="field">
            <label>التوريد اليوم (ل)</label>
            <input lang="fr" dir="ltr" type="text" inputmode="decimal" data-fuel="${fuelKey}" data-i="${i}" data-k="livraison" value="${fmt(num(t.livraison))}" readonly>
            <span class="lock-note">🔒 أوتوماتيك (زيدو من واجهة "🚚 التوريدات")</span>
          </div>
          <div class="field"><label>السعة القصوى (ل)</label><input lang="fr" dir="ltr" type="text" inputmode="decimal" data-fuel="${fuelKey}" data-i="${i}" data-k="capacite" value="${t.capacite}"></div>
        </div>
        <div class="tank-result">
          <div class="tr-item">المخزون المتبقي (أوتوماتيك): <b>${fmt(tankRestant)} ل</b></div>
        </div>
      </div>
    </div>`;
  }).join('');
  el.querySelectorAll('input').forEach(inp=>{
    inp.addEventListener('input', (e)=>{
      const {fuel, i, k} = e.target.dataset;
      const arr = fuel==='gasoil' ? APP.data.gasoilTanks : APP.data.essenceTanks;
      arr[i][k] = e.target.value;
      render();
      restoreFocus(e.target);
    });
  });
  el.querySelectorAll('.edit-stock-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const {fuel, i} = btn.dataset;
      openStockCodeModal(fuel, i);
    });
  });
}

// ==== Modale sécurisée générique : demande le code admin (champ masqué) ====
function closeCodeModal(){
  const overlay = document.getElementById('codeModalOverlay');
  if(!overlay) return;
  overlay.classList.remove('open');
  setTimeout(()=>overlay.remove(), 180);
}

function requireAdminCode(onSuccess, message){
  if(adminCodeVerifiedThisSession){
    onSuccess();
    return;
  }
  closeCodeModal();
  const overlay = document.createElement('div');
  overlay.id = 'codeModalOverlay';
  overlay.className = 'code-modal-overlay';
  overlay.addEventListener('click', (e)=>{ if(e.target===overlay) closeCodeModal(); });
  overlay.innerHTML = `
    <div class="code-modal">
      <h3><span class="code-shield">🔒</span> الرمز السري ديال الأدمين</h3>
      <p>${message || 'دخل الرمز السري باش تكمل. الرمز غادي يبان مخبي (••••) حتى لو كان حد جنبك.'}</p>
      <input type="password" id="stockCodeInput" inputmode="numeric" autocomplete="off" placeholder="••••">
      <div class="code-err" id="stockCodeErr"></div>
      <div class="code-actions">
        <button type="button" class="btn btn-ghost" id="stockCodeCancel">إلغاء</button>
        <button type="button" class="btn btn-gold" id="stockCodeOk">تأكيد</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  requestAnimationFrame(()=>overlay.classList.add('open'));

  const input = overlay.querySelector('#stockCodeInput');
  const errEl = overlay.querySelector('#stockCodeErr');
  setTimeout(()=>input.focus(), 60);

  const submit = ()=>{
    const pass = input.value;
    if(pass !== AUTH.pass){
      errEl.textContent = '⛔ الرمز السري غلط.';
      input.value='';
      input.focus();
      return;
    }
    closeCodeModal();
    adminCodeVerifiedThisSession = true;
    onSuccess();
  };
  overlay.querySelector('#stockCodeOk').addEventListener('click', submit);
  overlay.querySelector('#stockCodeCancel').addEventListener('click', closeCodeModal);
  input.addEventListener('keydown', (e)=>{ if(e.key==='Enter') submit(); });
}

function openStockCodeModal(fuel, i){
  requireAdminCode(()=>openStockValueModal(fuel, i), 'دخل الرمز السري باش تقدر تبدل المخزون يدويا. الرمز غادي يبان مخبي (••••) حتى لو كان حد جنبك.');
}

function openStockValueModal(fuel, i){
  closeCodeModal();
  const arr = fuel==='gasoil' ? APP.data.gasoilTanks : APP.data.essenceTanks;
  const current = num(arr[i].stockInitial);

  const overlay = document.createElement('div');
  overlay.id = 'codeModalOverlay';
  overlay.className = 'code-modal-overlay';
  overlay.addEventListener('click', (e)=>{ if(e.target===overlay) closeCodeModal(); });
  overlay.innerHTML = `
    <div class="code-modal">
      <h3>✏️ تعديل المخزون يدويا</h3>
      <p>دخل المخزون الجديد في البداية (بالليتر). هاد التعديل غادي يبدل الحساب الأوتوماتيكي.</p>
      <input type="text" id="stockValueInput" lang="fr" dir="ltr" inputmode="decimal" value="${fmt(current)}">
      <div class="code-err" id="stockValueErr"></div>
      <div class="code-actions">
        <button type="button" class="btn btn-ghost" id="stockValueCancel">إلغاء</button>
        <button type="button" class="btn btn-gold" id="stockValueOk">تأكيد</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  requestAnimationFrame(()=>overlay.classList.add('open'));

  const input = overlay.querySelector('#stockValueInput');
  const errEl = overlay.querySelector('#stockValueErr');
  setTimeout(()=>{ input.focus(); input.select(); }, 60);

  const submit = ()=>{
    const val = input.value;
    const n = num(val);
    if(isNaN(n) || val.trim()===''){
      errEl.textContent = '⚠️ خاصك تدخل رقم صحيح';
      return;
    }
    if(!confirm(translateText('واش متأكد بغيتي تبدل المخزون يدويا؟ هاد التعديل غادي يبدل الحساب الأوتوماتيكي.'))) return;
    arr[i].stockInitial = n;
    closeCodeModal();
    render();
    autosaveCurrentDay();
    flashStatus('✅ تم تعديل المخزون يدويا');
  };
  overlay.querySelector('#stockValueOk').addEventListener('click', submit);
  overlay.querySelector('#stockValueCancel').addEventListener('click', closeCodeModal);
  input.addEventListener('keydown', (e)=>{ if(e.key==='Enter') submit(); });
}

async function renderRestockView(){
  const container = document.getElementById('viewContainer');
  const draft = APP.restockDraft;
  const fuel = FUEL[draft.fuel];
  container.innerHTML = `
    <section class="block">
      <div class="block-head"><span class="dot s"></span><h2>تسجيل توريد جديد</h2></div>
      <div class="pump-card" style="max-width:640px">
        <div class="field"><label>التاريخ</label><input lang="fr" dir="ltr" type="date" id="rsDate" value="${draft.date}"></div>
        <div class="field"><label>نوع الوقود</label>
          <select id="rsFuel">
            <option value="gasoil" ${draft.fuel==='gasoil'?'selected':''}>مازوت</option>
            <option value="essence" ${draft.fuel==='essence'?'selected':''}>إيسانس</option>
          </select>
        </div>
        <div class="field"><label>السيترنة</label>
          <select id="rsTank">
            ${Array.from({length:fuel.tanks},(_,ti)=>`<option value="${ti}" ${Number(draft.tank)===ti?'selected':''}>سيترنة ${ti+1}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>الكمية الموردة (ل)</label><input lang="fr" dir="ltr" type="text" inputmode="decimal" id="rsQuantite" value="${draft.quantite}"></div>
        <div class="field"><label>ملاحظة (اختياري)</label><input type="text" id="rsNote" value="${draft.note||''}" placeholder="مثلا: اسم المورد"></div>
        <button class="btn btn-gold" id="addDeliveryBtn" style="width:100%">➕ تسجيل التوريد</button>
      </div>
    </section>

    <section class="block">
      <div class="block-head"><span class="dot g"></span><h2>سجل التوريدات</h2></div>
      <div class="history-head" style="margin-bottom:12px">
        <span></span>
        <select id="rsMonthFilter" class="month-filter"><option value="">كل الأشهر</option></select>
      </div>
      <div id="deliveryList" class="delivery-list"><span class="hist-empty">جارٍ التحميل…</span></div>
      <div class="credit-total" id="deliveryTotals"></div>
    </section>
  `;

  document.getElementById('rsFuel').addEventListener('change', (e)=>{
    draft.date = document.getElementById('rsDate').value || draft.date;
    draft.quantite = document.getElementById('rsQuantite').value;
    draft.note = document.getElementById('rsNote').value;
    draft.fuel = e.target.value;
    draft.tank = '0';
    renderRestockView();
  });

  document.getElementById('addDeliveryBtn').addEventListener('click', async ()=>{
    const dateVal = document.getElementById('rsDate').value;
    const fuelVal = document.getElementById('rsFuel').value;
    const tankVal = document.getElementById('rsTank').value;
    const quantiteVal = document.getElementById('rsQuantite').value;
    const noteVal = document.getElementById('rsNote').value;
    if(!dateVal || num(quantiteVal) <= 0){
      flashStatus('⚠ خاصك تدخل تاريخ وكمية صحيحة');
      return;
    }
    const list = await getDeliveries();
    list.push({
      id: 'd'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),
      date: dateVal,
      fuel: fuelVal,
      tank: tankVal,
      quantite: quantiteVal,
      note: noteVal,
    });
    const ok = await saveDeliveries(list);
    if(!ok){ flashStatus('⚠ تعذّر الحفظ'); return; }
    await addDeliveryToTankLivraison(dateVal, fuelVal, tankVal, quantiteVal);
    draft.date = dateVal;
    draft.fuel = fuelVal;
    draft.tank = tankVal;
    draft.quantite = '';
    draft.note = '';
    flashStatus('✅ تم تسجيل التوريد وتحديث المخزون');
    renderRestockView();
  });

  await renderDeliveryList();
}

async function renderDeliveryList(){
  const container = document.getElementById('deliveryList');
  const filterSelect = document.getElementById('rsMonthFilter');
  const totalsEl = document.getElementById('deliveryTotals');
  if(!container) return;
  const list = (await getDeliveries()).slice().sort((a,b)=> b.date.localeCompare(a.date));

  if(filterSelect){
    const months = [...new Set(list.map(item=>item.date.slice(0,7)))].sort().reverse();
    const monthLabel = m => {
      const [y,mo] = m.split('-');
      const noms = ['يناير','فبراير','مارس','أبريل','ماي','يونيو','يوليوز','غشت','شتنبر','أكتوبر','نونبر','دجنبر'];
      return `${noms[parseInt(mo,10)-1]} ${y}`;
    };
    filterSelect.innerHTML = '<option value="">كل الأشهر</option>' +
      months.map(m=>`<option value="${m}" ${APP.deliveryMonthFilter===m?'selected':''}>${monthLabel(m)}</option>`).join('');
    filterSelect.value = APP.deliveryMonthFilter || '';
    filterSelect.onchange = (e)=>{ APP.deliveryMonthFilter = e.target.value; renderDeliveryList(); };
  }

  const filtered = APP.deliveryMonthFilter ? list.filter(item=>item.date.startsWith(APP.deliveryMonthFilter)) : list;

  if(filtered.length===0){
    container.innerHTML = '<span class="hist-empty">ما كاين حتى توريد مسجل فهاد الفترة</span>';
    if(totalsEl) totalsEl.innerHTML = '';
    return;
  }

  container.innerHTML = filtered.map(item=>{
    const fuel = FUEL[item.fuel] || FUEL.gasoil;
    return `
    <div class="delivery-item">
      <div class="di-left">
        <span class="dot ${fuel.color}"></span>
        <div>
          <div class="di-date">${formatDMY(item.date)}</div>
          <div class="di-sub">${fuel.label} • سيترنة ${Number(item.tank)+1}${item.note?(' • '+escapeHtml(item.note)):''}</div>
        </div>
      </div>
      <div class="di-right">
        <b style="color:var(--${fuel.color==='g'?'gasoil':'essence'})">${fmt(num(item.quantite))} ل</b>
        <button class="btn-icon-del" data-id="${item.id}" title="حذف">✖</button>
      </div>
    </div>`;
  }).join('');

  container.querySelectorAll('.btn-icon-del').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const id = btn.dataset.id;
      const all = await getDeliveries();
      const item = all.find(it=>it.id === id);
      const next = all.filter(item=>item.id !== id);
      await saveDeliveries(next);
      if(item){
        await removeDeliveryFromTankLivraison(item.date, item.fuel, item.tank, item.quantite);
        if(item.date === APP.date){ render(); }
      }
      flashStatus('🗑 تم حذف التوريد ونقص المخزون');
      renderDeliveryList();
    });
  });

  if(totalsEl){
    const totalGasoil = filtered.filter(item=>item.fuel==='gasoil').reduce((s,item)=>s+num(item.quantite),0);
    const totalEssence = filtered.filter(item=>item.fuel==='essence').reduce((s,item)=>s+num(item.quantite),0);
    totalsEl.innerHTML = `
      <span>مجموع المازوت الموَرَّد: <b style="color:var(--gasoil)">${fmt(totalGasoil)} ل</b></span>
      <span>مجموع الإيسانس الموَرَّد: <b style="color:var(--essence)">${fmt(totalEssence)} ل</b></span>
    `;
  }
}

async function renderMarsonView(){
  const d = APP.data;
  const gasoilRestants = d.gasoilTanks.map((t,i)=> num(t.stockInitial) + num(t.livraison) - soldByTank(d.gasoilPumps, i));
  const essStockInit = d.essenceTanks.reduce((s,t)=>s+num(t.stockInitial),0);
  const essLivraison = d.essenceTanks.reduce((s,t)=>s+num(t.livraison),0);
  const essRestant = essStockInit + essLivraison - totalSold(d.essencePumps);

  const container = document.getElementById('viewContainer');
  container.innerHTML = `
    <section class="block">
      <div class="block-head"><span class="dot s"></span><h2>المخزون — السيترنات</h2></div>
      <div class="tanks-row" id="gasoilTanksRow"></div>
      <div class="tanks-row" style="margin-top:14px" id="essenceTanksRow"></div>
    </section>

    <section class="block">
      <div class="block-head"><span class="dot" style="background:var(--danger);box-shadow:0 0 10px var(--danger)"></span><h2>توريدات هاد اليوم</h2></div>
      <div id="marsonDeliveries" class="delivery-list"><span class="hist-empty">جارٍ التحميل…</span></div>
    </section>
  `;

  renderTanks('gasoilTanksRow', d.gasoilTanks, 'gasoil', gasoilRestants);
  renderTanks('essenceTanksRow', d.essenceTanks, 'essence', [essRestant]);

  await renderMarsonDeliveries();
}

async function renderMarsonDeliveries(){
  const el = document.getElementById('marsonDeliveries');
  if(!el) return;
  const all = await getDeliveries();
  const todays = all.filter(item=>item.date===APP.date);
  if(todays.length===0){
    el.innerHTML = '<span class="hist-empty">ما توصلاتش شي توريدات لهاد اليوم</span>';
    return;
  }
  el.innerHTML = todays.map(item=>{
    const fuel = FUEL[item.fuel] || FUEL.gasoil;
    return `
    <div class="delivery-item">
      <div class="di-left">
        <span class="dot ${fuel.color}"></span>
        <div>
          <div class="di-date">${fuel.label} — سيترنة ${Number(item.tank)+1}</div>
          <div class="di-sub">${item.note?escapeHtml(item.note):''}</div>
        </div>
      </div>
      <div class="di-right">
        <b style="color:var(--${fuel.color==='g'?'gasoil':'essence'})">${fmt(num(item.quantite))} ل</b>
      </div>
    </div>`;
  }).join('');
}

function renderCredits(containerId, credits){
  const el = document.getElementById(containerId);
  if(!credits || credits.length===0){
    el.innerHTML = '<span class="hist-empty">ما كاين حتى زبون بالكريدي فهاد اليوم</span>';
    return;
  }
  el.innerHTML = credits.map((c,i)=>`
    <div class="credit-row ${c.paye?'paid':''}">
      <input type="text" placeholder="سمية الزبون" data-i="${i}" data-k="nom" class="credit-nom" value="${c.nom||''}">
      <input lang="fr" dir="ltr" type="text" inputmode="decimal" placeholder="المبلغ" data-i="${i}" data-k="montant" class="credit-montant" value="${c.montant||''}">
      <select data-i="${i}" class="credit-type" data-type="${c.type||'kach'}">
        <option value="kach" ${c.type==='kach'||!c.type?'selected':''}>💵 كاش</option>
        <option value="mazot" ${c.type==='mazot'?'selected':''}>⛽ مازوط</option>
        <option value="isans" ${c.type==='isans'?'selected':''}>⛽ إيسانس</option>
      </select>
      <label class="credit-paid-toggle">
        <input type="checkbox" data-i="${i}" class="credit-paye" ${c.paye?'checked':''}>
        <span>${c.paye?'✅ خلص':'❌ ماخلصش'}</span>
      </label>
      <button class="btn-icon-del" data-i="${i}" title="حذف">✖</button>
    </div>
  `).join('');
  el.querySelectorAll('.credit-nom, .credit-montant').forEach(inp=>{
    inp.addEventListener('input', (e)=>{
      const {i, k} = e.target.dataset;
      APP.data.credits[i][k] = e.target.value;
      render();
      restoreCreditFocus(e.target);
    });
  });
  el.querySelectorAll('.credit-type').forEach(sel=>{
    sel.addEventListener('change', (e)=>{
      const i = e.target.dataset.i;
      APP.data.credits[i].type = e.target.value;
      render();
    });
  });
  el.querySelectorAll('.credit-paye').forEach(chk=>{
    chk.addEventListener('change', (e)=>{
      const i = e.target.dataset.i;
      APP.data.credits[i].paye = e.target.checked;
      render();
    });
  });
  el.querySelectorAll('.btn-icon-del').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const i = e.target.dataset.i;
      APP.data.credits.splice(i,1);
      render();
    });
  });
}

function restoreCreditFocus(originalEl){
  const {i, k} = originalEl.dataset;
  requestAnimationFrame(()=>{
    const sel = `.credit-${k}[data-i="${i}"]`;
    const el = document.querySelector(sel);
    if(el){
      el.focus();
      const val = el.value;
      el.setSelectionRange(val.length, val.length);
    }
  });
}

// keep focus on the input the user is typing in after a full re-render
function restoreFocus(originalEl){
  const {fuel, i, k} = originalEl.dataset;
  requestAnimationFrame(()=>{
    const sel = `input[data-fuel="${fuel}"][data-i="${i}"][data-k="${k}"]`;
    const el = document.querySelector(sel);
    if(el){
      el.focus();
      const val = el.value;
      el.setSelectionRange(val.length, val.length);
    }
  });
}

async function autosaveCurrentDay(){
  if(!APP.data) return;
  const key = 'jour:'+APP.data.date;
  await safeSet(key, JSON.stringify(APP.data));
  let list = await getHistoryList();
  if(!list.includes(APP.data.date)){
    list.push(APP.data.date);
    await safeSet('jours-liste', JSON.stringify(list));
  }
}

async function saveCurrentDay(){
  await autosaveCurrentDay();
  flashStatus('✅ تم حفظ بيانات '+APP.data.date);
  renderHistory();
}

function closeDaySheet(){
  const overlay = document.getElementById('daySheetOverlay');
  const sheet = document.getElementById('daySheetPanel');
  if(!overlay || !sheet) return;
  overlay.classList.remove('open');
  sheet.classList.remove('open');
  setTimeout(()=>{ overlay.remove(); sheet.remove(); }, 220);
}

async function openDaySheet(date){
  closeDaySheet();
  const raw = await safeGet('jour:'+date);
  if(!raw){ flashStatus('⚠ ماكايناش بيانات لهاد اليوم'); return; }
  let day;
  try{ day = JSON.parse(raw); }catch(e){ flashStatus('⚠ تعذّرت قراءة البيانات'); return; }

  const totalGasoilL = totalSold(day.gasoilPumps||[]);
  const totalEssenceL = totalSold(day.essencePumps||[]);
  const totalGasoilMAD = totalMontant(day.gasoilPumps||[]);
  const totalEssenceMAD = totalMontant(day.essencePumps||[]);
  const totalMAD = totalGasoilMAD + totalEssenceMAD;
  const credits = day.credits || [];
  const totalCreditUnpaid = credits.filter(c=>!c.paye).reduce((s,c)=>s+num(c.montant),0);
  const totalCashReel = totalMAD - totalCreditUnpaid;

  const overlay = document.createElement('div');
  overlay.id = 'daySheetOverlay';
  overlay.className = 'sheet-overlay';
  overlay.addEventListener('click', closeDaySheet);
  document.body.appendChild(overlay);

  const sheet = document.createElement('div');
  sheet.id = 'daySheetPanel';
  sheet.className = 'day-sheet';
  sheet.innerHTML = `
    <div class="day-sheet-head">
      <h3>📅 ${formatDMY(date)}${(day.employe&&day.employe.nom)?` — 👤 ${escapeHtml(day.employe.nom)} (${SHIFT_LABELS[day.employe.shift]||SHIFT_LABELS.kamil})`:''}</h3>
      <button class="day-sheet-close" id="daySheetCloseBtn">✕</button>
    </div>
    <div class="day-sheet-body">
      <div class="kpis">
        <div class="kpi total">
          <div class="lbl">إجمالي مبيعات اليوم</div>
          <div class="val">${fmt(totalMAD)} DH</div>
        </div>
        <div class="kpi" style="border-color:rgba(31,143,82,.4);background:linear-gradient(160deg, #edf6f1, var(--panel))">
          <div class="lbl">الفلوس الحقيقية (بعد خصم الكريدي)</div>
          <div class="val" style="color:var(--essence)">${fmt(totalCashReel)} DH</div>
        </div>
        <div class="kpi gasoil">
          <div class="lbl">مازوت مباع</div>
          <div class="val">${fmt(totalGasoilL)} ل — ${fmt(totalGasoilMAD)} DH</div>
        </div>
        <div class="kpi essence">
          <div class="lbl">إيسانس مباع</div>
          <div class="val">${fmt(totalEssenceL)} ل — ${fmt(totalEssenceMAD)} DH</div>
        </div>
        <div class="kpi" style="border-color:rgba(194,58,52,.4)">
          <div class="lbl">كريدي غير مؤدى</div>
          <div class="val" style="color:var(--danger)">${fmt(totalCreditUnpaid)} DH</div>
        </div>
      </div>
      ${credits.length ? `
      <div class="credit-card">
        <div class="credit-list">
          ${credits.map(c=>`
            <div class="credit-row ${c.paye?'paid':''}" style="grid-template-columns:1.2fr .9fr .9fr auto">
              <span>${escapeHtml(c.nom||'—')}</span>
              <span style="direction:ltr">${fmt(num(c.montant))} DH</span>
              <span class="credit-type-badge ${creditTypeClass(c.type)}">${creditTypeLabel(c.type)}</span>
              <span>${c.paye?'✅ خلص':'❌ ماخلصش'}</span>
            </div>`).join('')}
        </div>
      </div>` : ''}
    </div>
    <div class="day-sheet-actions">
      <button class="btn btn-gold" id="daySheetEditBtn" style="width:100%">✏️ افتح هاد اليوم للتعديل</button>
    </div>
  `;
  document.body.appendChild(sheet);

  requestAnimationFrame(()=>{
    overlay.classList.add('open');
    sheet.classList.add('open');
  });

  document.getElementById('daySheetCloseBtn').addEventListener('click', closeDaySheet);
  document.getElementById('daySheetEditBtn').addEventListener('click', async ()=>{
    closeDaySheet();
    await loadDay(date);
    APP.view = 'daily';
    render();
  });
}

function renderSettingsView(){
  const app = document.getElementById('viewContainer');
  const bgPresets = ['#f6f1e6','#f4ede0','#eef4ec','#eef0f5','#f6ecec'];
  app.innerHTML = `
    <section class="block">
      <div class="block-head"><span class="dot s"></span><h2>إعدادات المحطة</h2></div>
      <div class="pump-card" style="max-width:520px;">
        <div class="field">
          <label>اسم المحطة / الشركة</label>
          <input type="text" id="setName" value="${escapeHtml(SETTINGS.name)}">
        </div>
        <div class="field">
          <label>الوصف الصغير (تحت الاسم)</label>
          <input type="text" id="setSubtitle" value="${escapeHtml(SETTINGS.subtitle)}">
        </div>
        <div class="field">
          <label>الشعار (Logo)</label>
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:10px;">
            <div class="brand-badge" id="logoPreview" style="width:52px;height:52px;">${SETTINGS.logoImage ? `<img src="${SETTINGS.logoImage}" style="width:100%;height:100%;object-fit:cover;">` : escapeHtml(SETTINGS.logo||'⛽')}</div>
            <input type="file" id="setLogoFile" accept="image/*" style="flex:1;">
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <input type="text" id="setLogoEmoji" placeholder="⛽" value="${SETTINGS.logoImage ? '' : escapeHtml(SETTINGS.logo||'')}" style="width:70px;text-align:center;background:var(--panel2);border:1px solid var(--line);color:var(--text);padding:9px;border-radius:9px;">
            <span style="color:var(--muted);font-size:12px;">ولا كتب إيموجي (إلا ما رفعتيش صورة)</span>
            <button class="btn btn-ghost" id="setLogoClear" type="button" style="margin-inline-start:auto;">🗑 مسح الصورة</button>
          </div>
        </div>
        <div class="field">
          <label>لون خلفية الصفحة</label>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
            <input type="color" id="setBgColor" value="${SETTINGS.bg}" style="width:52px;height:38px;border:1px solid var(--line);border-radius:8px;background:var(--panel2);padding:2px;">
            ${bgPresets.map(c=>`<button type="button" class="bg-preset" data-color="${c}" style="width:28px;height:28px;border-radius:8px;border:2px solid ${SETTINGS.bg===c?'var(--gold)':'var(--line)'};background:${c};cursor:pointer;"></button>`).join('')}
          </div>
        </div>
        <div class="field">
          <label>صورة خلفية للصفحة كاملة (اختياري)</label>
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:10px;">
            <div id="bgImagePreview" style="width:70px;height:44px;border-radius:8px;overflow:hidden;border:1px solid var(--line);background:var(--panel2);display:flex;align-items:center;justify-content:center;font-size:10.5px;color:var(--muted);text-align:center;">${SETTINGS.bgImage ? `<img src="${SETTINGS.bgImage}" style="width:100%;height:100%;object-fit:cover;">` : 'بلا صورة'}</div>
            <input type="file" id="setBgImageFile" accept="image/*" style="flex:1;">
            <button class="btn btn-ghost" id="setBgImageClear" type="button">🗑 مسح</button>
          </div>
          <p style="color:var(--muted);font-size:11.5px;margin:0;line-height:1.6;">
            بغيتي صورة مأخوذة من Google؟ دوز على Google Images، بغيتي الصورة، ضغط بالزر اليمين واختار "حفظ الصورة باسم" (Save image as) باش تسجلها فPC/الهاتف ديالك، من بعد ضغط "Choose File" لفوق وختارها.
          </p>
        </div>
        <div class="field">
          <label>رقم الحساب البنكي (RIB) — كيبان فالفواتير</label>
          <input lang="fr" dir="ltr" type="text" id="setRib" value="${escapeHtml(SETTINGS.rib||'')}" placeholder="مثلا: 007 780 0001234567890012 34" style="text-align:left;">
        </div>
        <div class="field">
          <label>العنوان</label>
          <input type="text" id="setAddress" value="${escapeHtml(SETTINGS.address||'')}" placeholder="مثلا: حي بوكدايم زنقة 14 رقم 183، العيون">
        </div>
        <div class="field">
          <label>الهاتف</label>
          <input lang="fr" dir="ltr" type="text" id="setPhone" value="${escapeHtml(SETTINGS.phone||'')}" placeholder="0661955922" style="text-align:left;">
        </div>
        <div class="field">
          <label>الباتنتا (Patente)</label>
          <input lang="fr" dir="ltr" type="text" id="setPatente" value="${escapeHtml(SETTINGS.patente||'')}" style="text-align:left;">
        </div>
        <div class="field">
          <label>المعرف الضريبي (I.F N°)</label>
          <input lang="fr" dir="ltr" type="text" id="setIf" value="${escapeHtml(SETTINGS.ifNumber||'')}" style="text-align:left;">
        </div>
        <div class="field">
          <label>السجل التجاري (RC N°)</label>
          <input lang="fr" dir="ltr" type="text" id="setRc" value="${escapeHtml(SETTINGS.rcNumber||'')}" style="text-align:left;">
        </div>
        <div class="field">
          <label>ICE ديال المحطة/الشركة</label>
          <input lang="fr" dir="ltr" type="text" id="setStationIce" value="${escapeHtml(SETTINGS.stationIce||'')}" style="text-align:left;">
        </div>
        <div class="pump-result" style="border-top:none;padding-top:0;">
          <button class="btn btn-gold" id="setSaveBtn" style="width:100%;">💾 حفظ الإعدادات</button>
        </div>
      </div>
    </section>
  `;

  let pendingLogoImage = SETTINGS.logoImage || '';

  document.getElementById('setLogoFile').addEventListener('change', (e)=>{
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ()=>{
      pendingLogoImage = reader.result;
      document.getElementById('logoPreview').innerHTML = `<img src="${pendingLogoImage}" style="width:100%;height:100%;object-fit:cover;">`;
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('setLogoClear').addEventListener('click', ()=>{
    pendingLogoImage = '';
    document.getElementById('setLogoFile').value = '';
    document.getElementById('logoPreview').innerHTML = escapeHtml(document.getElementById('setLogoEmoji').value || '⛽');
  });
  document.getElementById('setLogoEmoji').addEventListener('input', (e)=>{
    if(!pendingLogoImage){
      document.getElementById('logoPreview').textContent = e.target.value || '⛽';
    }
  });
  document.querySelectorAll('.bg-preset').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.getElementById('setBgColor').value = btn.dataset.color;
    });
  });

  let pendingBgImage = SETTINGS.bgImage || '';
  document.getElementById('setBgImageFile').addEventListener('change', (e)=>{
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ()=>{
      pendingBgImage = reader.result;
      document.getElementById('bgImagePreview').innerHTML = `<img src="${pendingBgImage}" style="width:100%;height:100%;object-fit:cover;">`;
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('setBgImageClear').addEventListener('click', ()=>{
    pendingBgImage = '';
    document.getElementById('setBgImageFile').value = '';
    document.getElementById('bgImagePreview').innerHTML = 'بلا صورة';
  });

  document.getElementById('setSaveBtn').addEventListener('click', ()=>{
    SETTINGS.name = document.getElementById('setName').value.trim() || 'تسيير محطة الوقود';
    SETTINGS.subtitle = document.getElementById('setSubtitle').value.trim();
    SETTINGS.logoImage = pendingLogoImage;
    SETTINGS.logo = document.getElementById('setLogoEmoji').value.trim();
    SETTINGS.bg = document.getElementById('setBgColor').value;
    SETTINGS.bgImage = pendingBgImage;
    SETTINGS.rib = document.getElementById('setRib').value.trim();
    SETTINGS.address = document.getElementById('setAddress').value.trim();
    SETTINGS.phone = document.getElementById('setPhone').value.trim();
    SETTINGS.patente = document.getElementById('setPatente').value.trim();
    SETTINGS.ifNumber = document.getElementById('setIf').value.trim();
    SETTINGS.rcNumber = document.getElementById('setRc').value.trim();
    SETTINGS.stationIce = document.getElementById('setStationIce').value.trim();
    saveSettings(SETTINGS);
    applySettings();
    flashStatus('✅ تم حفظ الإعدادات');
    render();
  });
}

// ===== فاتورة عامة (بلا علاقة بالكريدي) =====
const PAIEMENT_OPTIONS = [
  {v:'especes', l:'نقدا'},
  {v:'cheque', l:'صك (شيك)'},
  {v:'virement', l:'تحويل بنكي'},
  {v:'autre', l:'أخرى'},
];

async function peekNextInvoiceNumber(){
  const raw = await safeGet('facture-generale-compteur');
  const last = raw ? (parseInt(raw,10)||0) : 0;
  return last+1;
}
async function commitInvoiceNumber(n){
  await safeSet('facture-generale-compteur', String(n));
}
function formatInvoiceNumber(n){
  return 'FAC-' + String(n).padStart(4,'0');
}
function invoiceNumLabel(inv){
  if(inv.numeroText && inv.numeroText.trim()!=='') return inv.numeroText.trim();
  return inv.numero ? formatInvoiceNumber(inv.numero) : '—';
}

async function blankGeneralDraft(){
  const nextNum = await peekNextInvoiceNumber();
  return {
    id: null,
    numero: nextNum,
    numeroText: formatInvoiceNumber(nextNum),
    date: new Date().toISOString().slice(0,10),
    client: '',
    ice: '',
    paiement: 'especes',
    tva: 20,
    lignes: [ {designation:'', quantite:'', prixUnitaire:''} ],
  };
}
function ginvTotalsTTC(inv){
  return (inv.lignes||[]).reduce((s,l)=> s + num(l.quantite)*num(l.prixUnitaire), 0);
}
function ginvTotals(inv){
  const ttc = ginvTotalsTTC(inv);
  const tvaRate = num(inv.tva);
  const ht = ttc / (1 + tvaRate/100);
  const tva = ttc - ht;
  return {ht, tva, ttc};
}
function ginvTotal(inv){ return ginvTotals(inv).ttc; }

// ===== تفقيط: تحويل المبلغ إلى حروف (عربية) =====
const AR_ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
const AR_TEENS = ['عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'];
const AR_TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const AR_HUNDREDS = ['', 'مائة', 'مئتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
function arTwoDigits(n){
  if(n < 10) return AR_ONES[n];
  if(n < 20) return AR_TEENS[n-10];
  const t = Math.floor(n/10), o = n%10;
  if(o===0) return AR_TENS[t];
  return AR_ONES[o] + ' و' + AR_TENS[t];
}
function arThreeDigits(n){
  const h = Math.floor(n/100), r = n%100;
  const parts = [];
  if(h>0) parts.push(AR_HUNDREDS[h]);
  if(r>0) parts.push(arTwoDigits(r));
  return parts.join(' و');
}
function arGroupWords(n, forms){
  if(n===0) return '';
  if(n===1) return forms.singular;
  if(n===2) return forms.dual;
  if(n>=3 && n<=10) return arThreeDigits(n) + ' ' + forms.plural;
  return arThreeDigits(n) + ' ' + forms.singular;
}
function numberToArabicWords(num){
  num = Math.floor(num);
  if(num===0) return 'صفر';
  const milliard = Math.floor(num/1000000000);
  const million = Math.floor((num%1000000000)/1000000);
  const mille = Math.floor((num%1000000)/1000);
  const rest = num%1000;
  const parts = [];
  if(milliard>0) parts.push(arGroupWords(milliard, {singular:'مليار', dual:'ملياران', plural:'مليارات'}));
  if(million>0) parts.push(arGroupWords(million, {singular:'مليون', dual:'مليونان', plural:'ملايين'}));
  if(mille>0) parts.push(arGroupWords(mille, {singular:'ألف', dual:'ألفان', plural:'آلاف'}));
  if(rest>0) parts.push(arThreeDigits(rest));
  return parts.join(' و');
}
function montantEnLettres(total){
  const dirhams = Math.floor(Math.max(0,total));
  const centimes = Math.round((total - dirhams)*100);
  if(dirhams===0 && centimes===0) return 'صفر درهم';
  let text = '';
  if(dirhams>0){
    if(dirhams===1) text = 'درهم واحد';
    else if(dirhams===2) text = 'درهمان';
    else text = numberToArabicWords(dirhams) + ' درهم';
  }
  if(centimes>0){
    if(text) text += ' و';
    if(centimes===1) text += 'سنتيم واحد';
    else if(centimes===2) text += 'سنتيمان';
    else text += numberToArabicWords(centimes) + ' سنتيم';
  }
  return text + ' لا غير';
}

// ===== Montant en lettres (français) =====
const FR_ONES = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
const FR_TEENS = ['dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'];
const FR_TENS = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante-dix', 'quatre-vingt', 'quatre-vingt-dix'];
function frTwoDigits(n){
  if(n < 10) return FR_ONES[n];
  if(n < 20) return FR_TEENS[n-10];
  const t = Math.floor(n/10), o = n%10;
  if(t===7 || t===9){
    return FR_TENS[t-1] + '-' + FR_TEENS[o];
  }
  if(o===0) return FR_TENS[t];
  if(o===1 && (t===2||t===3||t===4||t===5||t===6||t===8)) return FR_TENS[t] + (t===8?'-et-un':' et un');
  return FR_TENS[t] + '-' + FR_ONES[o];
}
function frThreeDigits(n){
  const h = Math.floor(n/100), r = n%100;
  const parts = [];
  if(h>0){
    if(h===1) parts.push('cent');
    else parts.push(FR_ONES[h] + ' cent' + (r===0?'s':''));
  }
  if(r>0) parts.push(frTwoDigits(r));
  return parts.join(' ');
}
function numberToFrenchWords(num){
  num = Math.floor(num);
  if(num===0) return 'zéro';
  const milliard = Math.floor(num/1000000000);
  const million = Math.floor((num%1000000000)/1000000);
  const mille = Math.floor((num%1000000)/1000);
  const rest = num%1000;
  const parts = [];
  if(milliard>0) parts.push((milliard===1?'un':frThreeDigits(milliard)) + ' milliard' + (milliard>1?'s':''));
  if(million>0) parts.push((million===1?'un':frThreeDigits(million)) + ' million' + (million>1?'s':''));
  if(mille>0) parts.push(mille===1?'mille':frThreeDigits(mille) + ' mille');
  if(rest>0) parts.push(frThreeDigits(rest));
  return parts.join(' ');
}
function montantEnLettresFR(total){
  const dirhams = Math.floor(Math.max(0,total));
  const centimes = Math.round((total - dirhams)*100);
  if(dirhams===0 && centimes===0) return 'zéro DHs';
  let text = '';
  if(dirhams>0){
    text = numberToFrenchWords(dirhams) + ' ' + (dirhams===1 ? 'DH' : 'DHs');
  }
  if(centimes>0){
    if(text) text += ' et ';
    text += numberToFrenchWords(centimes) + ' ' + (centimes===1 ? 'centime' : 'centimes');
  }
  return text;
}
function paiementLabelFR(v){
  const m = {especes:'Espèces', cheque:'Chèque', virement:'Virement bancaire', autre:'Autre'};
  return m[v] || '—';
}

async function getGeneralInvoiceIds(){
  const raw = await safeGet('factures-generales-liste');
  if(!raw) return [];
  try{ return JSON.parse(raw); }catch(e){ return []; }
}
async function saveGeneralInvoiceIds(ids){
  return await safeSet('factures-generales-liste', JSON.stringify(ids));
}
async function getGeneralInvoice(id){
  const raw = await safeGet('facture-generale:'+id);
  if(!raw) return null;
  try{ return JSON.parse(raw); }catch(e){ return null; }
}
async function saveGeneralInvoice(inv){
  await safeSet('facture-generale:'+inv.id, JSON.stringify(inv));
  const ids = await getGeneralInvoiceIds();
  if(!ids.includes(inv.id)){
    ids.push(inv.id);
    await saveGeneralInvoiceIds(ids);
  }
}
async function deleteGeneralInvoice(id){
  await safeDelete('facture-generale:'+id);
  const ids = (await getGeneralInvoiceIds()).filter(x=>x!==id);
  await saveGeneralInvoiceIds(ids);
}

async function renderGeneralInvoicesSubView(){
  const sub = document.getElementById('invoiceSubContainer');
  if(!sub) return;
  const showForm = !!APP.generalDraft;
  sub.innerHTML = `
    <section class="block">
      <div class="block-head"><span class="dot s"></span><h2>فاتورة عامة (بلا علاقة بالكريدي)</h2></div>
      ${showForm ? '<div id="ginvFormArea"></div>' : '<button class="btn btn-gold" id="newGinvBtn" style="margin-bottom:18px;">➕ فاتورة جديدة</button>'}
      <div class="invoice-list" id="ginvList" style="margin-top:18px;"><span class="hist-empty">جارٍ التحميل…</span></div>
    </section>
  `;
  if(showForm){
    renderGeneralInvoiceForm();
  } else {
    document.getElementById('newGinvBtn').addEventListener('click', async ()=>{
      APP.generalDraft = await blankGeneralDraft();
      renderGeneralInvoicesSubView();
    });
  }
  renderGeneralInvoiceList();
}

function renderGeneralInvoiceForm(){
  const area = document.getElementById('ginvFormArea');
  if(!area) return;
  const d = APP.generalDraft;
  const t = ginvTotals(d);
  area.innerHTML = `
    <div class="credit-card" style="margin-bottom:18px;">
      <div class="field"><label>رقم الفاتورة</label><input lang="fr" dir="ltr" type="text" id="ginvNumero" value="${escapeHtml(d.numeroText||formatInvoiceNumber(d.numero))}" style="text-align:left;"></div>
      <div class="field"><label>الزبون</label><input type="text" id="ginvClient" value="${escapeHtml(d.client)}" placeholder="سمية الزبون"></div>
      <div class="field"><label>التاريخ</label><input lang="fr" dir="ltr" type="date" id="ginvDate" value="${d.date}"></div>
      <div class="field"><label>ICE ديال الزبون</label><input lang="fr" dir="ltr" type="text" id="ginvIce" value="${escapeHtml(d.ice||'')}" placeholder="مثلا: 001234567000089" style="text-align:left;"></div>
      <div class="field"><label>طريقة الدفع</label>
        <select id="ginvPaiement">
          ${PAIEMENT_OPTIONS.map(o=>`<option value="${o.v}" ${d.paiement===o.v?'selected':''}>${o.l}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>نسبة TVA (%)</label><input lang="fr" dir="ltr" type="text" inputmode="decimal" id="ginvTva" value="${d.tva}" style="max-width:120px;text-align:left;"></div>
      <div id="ginvLines"></div>
      <button class="btn btn-ghost" id="ginvAddLine" style="margin-top:6px;">➕ زيادة سطر</button>
      <div class="credit-total" id="ginvTotalsBox">
        <span>المجموع بدون TVA: <b id="ginvHtLbl">${fmt(t.ht)} DH</b></span>
        <span>TVA: <b id="ginvTvaLbl">${fmt(t.tva)} DH</b></span>
        <span>المجموع الكلي (TTC): <b id="ginvTtcLbl" style="color:var(--gold)">${fmt(t.ttc)} DH</b></span>
      </div>
      <div class="field" style="margin-top:10px;">
        <label>المبلغ بالحروف</label>
        <div id="ginvLettresBox" style="background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:9px 12px;font-size:13px;color:var(--muted);">${montantEnLettres(t.ttc)}</div>
      </div>
      <div class="footer-actions" style="margin-top:14px;">
        <button class="btn btn-gold" id="ginvSaveBtn">💾 حفظ الفاتورة</button>
        <button class="btn btn-ghost" id="ginvCancelBtn">✖ إلغاء</button>
      </div>
    </div>
  `;
  renderGinvLines();
  document.getElementById('ginvClient').addEventListener('input', (e)=>{ APP.generalDraft.client = e.target.value; });
  document.getElementById('ginvNumero').addEventListener('input', (e)=>{ APP.generalDraft.numeroText = e.target.value; });
  document.getElementById('ginvDate').addEventListener('change', (e)=>{ APP.generalDraft.date = e.target.value; });
  document.getElementById('ginvIce').addEventListener('input', (e)=>{ APP.generalDraft.ice = e.target.value; });
  document.getElementById('ginvPaiement').addEventListener('change', (e)=>{ APP.generalDraft.paiement = e.target.value; });
  document.getElementById('ginvTva').addEventListener('input', (e)=>{ APP.generalDraft.tva = e.target.value; updateGinvTotalsDisplay(); });
  document.getElementById('ginvAddLine').addEventListener('click', ()=>{
    APP.generalDraft.lignes.push({designation:'', quantite:'', prixUnitaire:''});
    renderGinvLines();
  });
  document.getElementById('ginvSaveBtn').addEventListener('click', saveCurrentGeneralInvoice);
  document.getElementById('ginvCancelBtn').addEventListener('click', ()=>{
    APP.generalDraft = null;
    renderGeneralInvoicesSubView();
  });
}

function updateGinvTotalsDisplay(){
  const d = APP.generalDraft;
  if(!d) return;
  const t = ginvTotals(d);
  const htLbl = document.getElementById('ginvHtLbl');
  const tvaLbl = document.getElementById('ginvTvaLbl');
  const ttcLbl = document.getElementById('ginvTtcLbl');
  const lettresBox = document.getElementById('ginvLettresBox');
  if(htLbl) htLbl.textContent = fmt(t.ht)+' DH';
  if(tvaLbl) tvaLbl.textContent = fmt(t.tva)+' DH';
  if(ttcLbl) ttcLbl.textContent = fmt(t.ttc)+' DH';
  if(lettresBox) lettresBox.textContent = montantEnLettres(t.ttc);
}

function renderGinvLines(){
  const el = document.getElementById('ginvLines');
  if(!el) return;
  const d = APP.generalDraft;
  el.innerHTML = d.lignes.map((l,i)=>{
    const montant = num(l.quantite) * num(l.prixUnitaire);
    return `
      <div class="ginv-row">
        <input type="text" placeholder="المنتوج / الخدمة" data-i="${i}" data-k="designation" class="ginv-designation" value="${escapeHtml(l.designation||'')}">
        <input lang="fr" dir="ltr" type="text" inputmode="decimal" placeholder="الكمية" data-i="${i}" data-k="quantite" class="ginv-quantite" value="${l.quantite||''}">
        <input lang="fr" dir="ltr" type="text" inputmode="decimal" placeholder="ثمن الوحدة" data-i="${i}" data-k="prixUnitaire" class="ginv-prixUnitaire" value="${l.prixUnitaire||''}">
        <span class="ginv-montant">${fmt(montant)} DH</span>
        <button class="btn-icon-del ginv-del-line" data-i="${i}" title="حذف">✖</button>
      </div>`;
  }).join('');
  el.querySelectorAll('.ginv-designation, .ginv-quantite, .ginv-prixUnitaire').forEach(inp=>{
    inp.addEventListener('input', (e)=>{
      const {i, k} = e.target.dataset;
      APP.generalDraft.lignes[i][k] = e.target.value;
      renderGinvLines();
      restoreGinvFocus(e.target);
    });
  });
  el.querySelectorAll('.ginv-del-line').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const i = parseInt(btn.dataset.i,10);
      APP.generalDraft.lignes.splice(i,1);
      if(APP.generalDraft.lignes.length===0) APP.generalDraft.lignes.push({designation:'',quantite:'',prixUnitaire:''});
      renderGinvLines();
    });
  });
  updateGinvTotalsDisplay();
}

function restoreGinvFocus(originalEl){
  const {i, k} = originalEl.dataset;
  requestAnimationFrame(()=>{
    const sel = `.ginv-${k}[data-i="${i}"]`;
    const el = document.querySelector(sel);
    if(el){
      el.focus();
      const val = el.value;
      el.setSelectionRange(val.length, val.length);
    }
  });
}

async function saveCurrentGeneralInvoice(){
  const d = APP.generalDraft;
  const client = (d.client||'').trim();
  if(!client){
    flashStatus('⚠ خاصك تكتب سمية الزبون');
    return;
  }
  const lignes = d.lignes
    .filter(l => (l.designation||'').trim() !== '' || num(l.quantite)>0 || num(l.prixUnitaire)>0)
    .map(l => ({designation:(l.designation||'').trim(), quantite:l.quantite, prixUnitaire:l.prixUnitaire}));
  if(lignes.length===0){
    flashStatus('⚠ خاصك تزيد سطر واحد ولا كثر فالفاتورة');
    return;
  }
  const inv = {
    id: d.id || Date.now().toString(),
    numero: d.numero,
    numeroText: (d.numeroText||'').trim(),
    date: d.date,
    client,
    ice: (d.ice||'').trim(),
    paiement: d.paiement || 'especes',
    tva: num(d.tva),
    lignes,
  };
  await saveGeneralInvoice(inv);
  if(!d.id){
    await commitInvoiceNumber(d.numero);
  }
  APP.generalDraft = null;
  flashStatus('✅ تسجلات الفاتورة');
  renderGeneralInvoicesSubView();
}

async function renderGeneralInvoiceList(){
  const container = document.getElementById('ginvList');
  if(!container) return;
  const ids = await getGeneralInvoiceIds();
  if(ids.length===0){
    container.innerHTML = '<span class="hist-empty">ماكاين حتى فاتورة عامة محفوظة</span>';
    return;
  }
  const invs = [];
  for(const id of ids){
    const inv = await getGeneralInvoice(id);
    if(inv) invs.push(inv);
  }
  invs.sort((a,b)=> (b.date+b.id).localeCompare(a.date+a.id));
  if(invs.length===0){
    container.innerHTML = '<span class="hist-empty">ماكاين حتى فاتورة عامة محفوظة</span>';
    return;
  }
  container.innerHTML = invs.map(inv=>{
    const total = ginvTotal(inv);
    const numLabel = invoiceNumLabel(inv);
    return `
      <div class="invoice-card" data-id="${inv.id}">
        <div>
          <div class="ic-name">🧾 ${escapeHtml(inv.client)}</div>
          <div class="ic-sub">${numLabel} • ${formatDMY(inv.date)} • ${inv.lignes.length} سطر</div>
        </div>
        <div class="ic-right">
          <div>
            <div class="ic-unpaid" style="color:var(--gold)">${fmt(total)} DH</div>
          </div>
          <button class="btn-icon-del ginv-del" data-id="${inv.id}" title="حذف">✖</button>
        </div>
      </div>`;
  }).join('');
  container.querySelectorAll('.invoice-card').forEach(card=>{
    card.addEventListener('click', (e)=>{
      if(e.target.closest('.ginv-del')) return;
      openGeneralInvoiceSheet(card.dataset.id);
    });
  });
  container.querySelectorAll('.ginv-del').forEach(btn=>{
    btn.addEventListener('click', async (e)=>{
      e.stopPropagation();
      if(!confirm(translateText('واش متأكد بغيتي تمسح هاد الفاتورة نهائيا؟'))) return;
      await deleteGeneralInvoice(btn.dataset.id);
      flashStatus('✅ تم حذف الفاتورة');
      renderGeneralInvoiceList();
    });
  });
}

function paiementLabel(v){
  const o = PAIEMENT_OPTIONS.find(x=>x.v===v);
  return o ? o.l : '—';
}

async function openGeneralInvoiceSheet(id){
  const inv = await getGeneralInvoice(id);
  if(!inv) return;
  closeInvoiceSheet();
  const t = ginvTotals(inv);
  const numLabel = invoiceNumLabel(inv);

  const overlay = document.createElement('div');
  overlay.id = 'invoiceSheetOverlay';
  overlay.className = 'sheet-overlay';
  overlay.addEventListener('click', closeInvoiceSheet);
  document.body.appendChild(overlay);

  const sheet = document.createElement('div');
  sheet.id = 'invoiceSheetPanel';
  sheet.className = 'day-sheet';
  sheet.innerHTML = `
    <div class="day-sheet-head">
      <h3>🧾 ${numLabel} — ${escapeHtml(inv.client)}</h3>
      <button class="day-sheet-close" id="invoiceSheetCloseBtn">✕</button>
    </div>
    <div class="day-sheet-body">
      <div class="credit-total" style="margin-top:0;border-top:none;padding-top:0;">
        <span>التاريخ: <b>${formatDMY(inv.date)}</b></span>
        <span>طريقة الدفع: <b>${paiementLabel(inv.paiement)}</b></span>
      </div>
      ${inv.ice ? `<div class="credit-total" style="margin-top:8px;padding-top:0;border-top:none;"><span>ICE الزبون: <b style="direction:ltr;unicode-bidi:plaintext;">${escapeHtml(inv.ice)}</b></span></div>` : ''}
      <div style="margin-top:14px;">
        ${inv.lignes.map(l=>`
          <div class="invoice-entry-row">
            <span class="ie-date">${escapeHtml(l.designation)} (${fmt(num(l.quantite))} × ${fmt(num(l.prixUnitaire))} DH)</span>
            <span class="ie-amt">${fmt(num(l.quantite)*num(l.prixUnitaire))} DH</span>
          </div>`).join('')}
      </div>
      <div class="credit-total" style="margin-top:10px;">
        <span>بدون TVA: <b>${fmt(t.ht)} DH</b></span>
        <span>TVA (${fmt(num(inv.tva))}%): <b>${fmt(t.tva)} DH</b></span>
        <span>الكلي (TTC): <b style="color:var(--gold)">${fmt(t.ttc)} DH</b></span>
      </div>
      <div class="field" style="margin-top:10px;">
        <label>المبلغ بالحروف</label>
        <div style="background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:9px 12px;font-size:13px;color:var(--muted);">${montantEnLettres(t.ttc)}</div>
      </div>
    </div>
    <div class="day-sheet-actions" style="display:flex;gap:10px;">
      <button class="btn btn-gold" id="invoicePrintBtn" style="flex:1;">🖨 طباعة</button>
    </div>
  `;
  document.body.appendChild(sheet);

  requestAnimationFrame(()=>{
    overlay.classList.add('open');
    sheet.classList.add('open');
  });

  document.getElementById('invoiceSheetCloseBtn').addEventListener('click', closeInvoiceSheet);
  document.getElementById('invoicePrintBtn').addEventListener('click', ()=> printGeneralInvoice(inv));
}

function capitalizeFirst(s){
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
function buildStampHtml(){
  const lines = [
    SETTINGS.name ? `<b>${escapeHtml(SETTINGS.name)}</b>` : '',
    SETTINGS.subtitle ? escapeHtml(SETTINGS.subtitle) : '',
    SETTINGS.address ? escapeHtml(SETTINGS.address) : '',
    SETTINGS.stationIce ? `ICE: ${escapeHtml(SETTINGS.stationIce)}` : '',
    SETTINGS.phone ? `GSM: ${escapeHtml(SETTINGS.phone)}` : '',
  ].filter(Boolean);
  if(lines.length===0) return '';
  return `<div class="pi-stamp-block"><div class="pi-stamp">${lines.join('<br>')}</div></div>`;
}
function buildWatermarkHtml(numText){
  return `<div class="pi-watermark">
    ${SETTINGS.name ? `<div class="wm-name">${escapeHtml(SETTINGS.name)}</div>` : ''}
    ${SETTINGS.address ? `<div class="wm-addr">${escapeHtml(SETTINGS.address)}</div>` : ''}
    ${numText ? `<div class="wm-num">${escapeHtml(numText)}</div>` : ''}
  </div>`;
}
function buildGeneralInvoiceArea(inv){
  const area = document.getElementById('printInvoiceArea');
  const t = ginvTotals(inv);
  const numLabel = invoiceNumLabel(inv);
  const footerLine1 = [
    SETTINGS.patente ? `Patente : ${escapeHtml(SETTINGS.patente)}` : '',
    SETTINGS.ifNumber ? `I.F N° : ${escapeHtml(SETTINGS.ifNumber)}` : '',
    SETTINGS.rcNumber ? `RC N° : ${escapeHtml(SETTINGS.rcNumber)}` : '',
  ].filter(Boolean).join(' *** ');
  const footerLine3 = [
    SETTINGS.phone ? `Tél : ${escapeHtml(SETTINGS.phone)}` : '',
    SETTINGS.address ? escapeHtml(SETTINGS.address) : '',
  ].filter(Boolean).join(' *** ');
  area.innerHTML = `
    ${buildWatermarkHtml('N : '+numLabel)}
    <div>
      <h2 class="pi-companyname">${escapeHtml(SETTINGS.name||'Station de Carburant')}</h2>
      ${SETTINGS.subtitle ? `<p class="pi-activity">${escapeHtml(SETTINGS.subtitle)}</p>` : ''}
    </div>
    <div class="pi-topline"></div>
    <div class="pi-titlerow">
      <div>
        <div class="pi-facture-title">FACTURE</div>
        <div class="pi-facture-num">N : ${escapeHtml(numLabel)}</div>
      </div>
      <div class="pi-date-right">LE ${formatDMY(inv.date)}</div>
    </div>
    <div class="pi-client-block">
      <div><b>CLIENT :</b> ${escapeHtml(inv.client)}</div>
      ${inv.ice ? `<div>ICE: ${escapeHtml(inv.ice)}</div>` : ''}
      <div><b>Mode pay</b> : ${paiementLabelFR(inv.paiement)}</div>
    </div>
    <table class="pi-table">
      <thead>
        <tr><th>Désignation</th><th class="amt">QTE</th><th class="amt">PU</th><th class="amt">Montant TTC</th></tr>
      </thead>
      <tbody>
        ${inv.lignes.map(l=>`<tr><td>${escapeHtml(l.designation)}</td><td class="amt">${fmt(num(l.quantite))}</td><td class="amt">${fmt(num(l.prixUnitaire))}</td><td class="amt">${fmt(num(l.quantite)*num(l.prixUnitaire))}</td></tr>`).join('')}
        <tr><td colspan="2"></td><td><b>HT</b></td><td class="amt">${fmt(t.ht)}</td></tr>
        <tr><td colspan="2"></td><td><b>TVA ${fmt(num(inv.tva))}%</b></td><td class="amt">${fmt(t.tva)}</td></tr>
        <tr><td colspan="2"></td><td><b>TTC</b></td><td class="amt">${fmt(t.ttc)}</td></tr>
      </tbody>
    </table>
    <div class="pi-arrete">
      <b>Arrêté la présente facture à la somme de :</b>
      <div class="pi-arrete-amount">${capitalizeFirst(montantEnLettresFR(t.ttc))}</div>
    </div>
    <div class="pi-signature">Signé</div>
    ${buildStampHtml()}
    <div class="pi-footer">
      ${footerLine1 ? `<div>${footerLine1}</div>` : ''}
      ${SETTINGS.stationIce ? `<div class="ice-line">ICE : ${escapeHtml(SETTINGS.stationIce)}</div>` : ''}
      ${footerLine3 ? `<div>${footerLine3}</div>` : ''}
    </div>
  `;
}
function printGeneralInvoice(inv){
  buildGeneralInvoiceArea(inv);
  window.print();
}
async function gatherAllCredits(){
  const list = await getHistoryList();
  const byCustomer = {};
  for(const date of list){
    const raw = await safeGet('jour:'+date);
    if(!raw) continue;
    let day;
    try{ day = JSON.parse(raw); }catch(e){ continue; }
    const credits = day.credits || [];
    credits.forEach((c, idx)=>{
      const name = (c.nom||'').trim();
      if(!name) return;
      if(!byCustomer[name]) byCustomer[name] = { totalAll:0, totalUnpaid:0, entries:[] };
      const amt = num(c.montant);
      byCustomer[name].totalAll += amt;
      if(!c.paye) byCustomer[name].totalUnpaid += amt;
      byCustomer[name].entries.push({ date, idx, montant: amt, type: c.type||'kach', paye: !!c.paye });
    });
  }
  Object.values(byCustomer).forEach(cust=>{
    cust.entries.sort((a,b)=> b.date.localeCompare(a.date));
  });
  return byCustomer;
}

async function renderInvoicesView(){
  const app = document.getElementById('viewContainer');
  if(!APP.invoiceSubView) APP.invoiceSubView = 'credit';
  app.innerHTML = `
    <div class="tabs" style="margin-bottom:18px;">
      <button class="tab-btn ${APP.invoiceSubView==='credit'?'active':''}" id="subTabCreditInv">👤 فواتير الزبناء (كريدي)</button>
      <button class="tab-btn ${APP.invoiceSubView==='general'?'active':''}" id="subTabGeneralInv">🧾 فاتورة عامة</button>
    </div>
    <div id="invoiceSubContainer"></div>
  `;
  document.getElementById('subTabCreditInv').addEventListener('click', ()=>{ APP.invoiceSubView='credit'; renderInvoicesView(); });
  document.getElementById('subTabGeneralInv').addEventListener('click', ()=>{ APP.invoiceSubView='general'; renderInvoicesView(); });

  if(APP.invoiceSubView === 'general'){
    renderGeneralInvoicesSubView();
  } else {
    renderCreditInvoicesSubView();
  }
}

async function renderCreditInvoicesSubView(){
  const sub = document.getElementById('invoiceSubContainer');
  if(!sub) return;
  sub.innerHTML = `
    <section class="block">
      <div class="block-head"><span class="dot s"></span><h2>فواتير الزبناء (كريدي)</h2></div>
      <input type="text" id="invoiceSearch" class="invoice-search" placeholder="🔍 قلب على زبون بالسمية...">
      <div class="invoice-list" id="invoiceList"><span class="hist-empty">جارٍ التحميل…</span></div>
    </section>
  `;
  const byCustomer = await gatherAllCredits();
  APP._invoiceData = byCustomer;
  renderInvoiceList(byCustomer, '');
  document.getElementById('invoiceSearch').addEventListener('input', (e)=>{
    renderInvoiceList(byCustomer, e.target.value.trim());
  });
}

function renderInvoiceList(byCustomer, filterText){
  const container = document.getElementById('invoiceList');
  if(!container) return;
  const q = filterText.toLowerCase();
  let names = Object.keys(byCustomer).filter(n=> n.toLowerCase().includes(q));
  names.sort((a,b)=> byCustomer[b].totalUnpaid - byCustomer[a].totalUnpaid);
  if(names.length===0){
    container.innerHTML = '<span class="hist-empty">ماكاينش زبناء بكريدي حاليا</span>';
    return;
  }
  container.innerHTML = names.map(name=>{
    const c = byCustomer[name];
    return `
      <div class="invoice-card" data-name="${escapeHtml(name)}">
        <div>
          <div class="ic-name">👤 ${escapeHtml(name)}</div>
          <div class="ic-sub">${c.entries.length} عملية</div>
        </div>
        <div class="ic-right">
          <div>
            <div class="ic-unpaid">${fmt(c.totalUnpaid)} DH</div>
            <div class="ic-total">مجموع كلي: ${fmt(c.totalAll)} DH</div>
          </div>
        </div>
      </div>`;
  }).join('');
  container.querySelectorAll('.invoice-card').forEach(card=>{
    card.addEventListener('click', ()=> openInvoiceSheet(card.dataset.name));
  });
}

async function toggleInvoiceEntryPaid(name, date, idx){
  const raw = await safeGet('jour:'+date);
  if(!raw) return;
  let day;
  try{ day = JSON.parse(raw); }catch(e){ return; }
  if(!day.credits || !day.credits[idx]) return;
  day.credits[idx].paye = !day.credits[idx].paye;
  await safeSet('jour:'+date, JSON.stringify(day));
  if(date === APP.date && APP.data){ APP.data.credits = day.credits; }
  const byCustomer = await gatherAllCredits();
  APP._invoiceData = byCustomer;
  openInvoiceSheet(name);
  const searchInput = document.getElementById('invoiceSearch');
  if(searchInput) renderInvoiceList(byCustomer, searchInput.value.trim());
}

function closeInvoiceSheet(){
  const overlay = document.getElementById('invoiceSheetOverlay');
  const sheet = document.getElementById('invoiceSheetPanel');
  if(!overlay || !sheet) return;
  overlay.classList.remove('open');
  sheet.classList.remove('open');
  setTimeout(()=>{ overlay.remove(); sheet.remove(); }, 220);
}

function openInvoiceSheet(name){
  closeInvoiceSheet();
  const cust = APP._invoiceData && APP._invoiceData[name];
  if(!cust) return;

  const overlay = document.createElement('div');
  overlay.id = 'invoiceSheetOverlay';
  overlay.className = 'sheet-overlay';
  overlay.addEventListener('click', closeInvoiceSheet);
  document.body.appendChild(overlay);

  const sheet = document.createElement('div');
  sheet.id = 'invoiceSheetPanel';
  sheet.className = 'day-sheet';
  sheet.innerHTML = `
    <div class="day-sheet-head">
      <h3>🧾 فاتورة — ${escapeHtml(name)}</h3>
      <button class="day-sheet-close" id="invoiceSheetCloseBtn">✕</button>
    </div>
    <div class="day-sheet-body">
      <div class="credit-total" style="margin-top:0;border-top:none;padding-top:0;">
        <span>مجموع كلي: <b>${fmt(cust.totalAll)} DH</b></span>
        <span>غير مؤدى: <b style="color:var(--danger)">${fmt(cust.totalUnpaid)} DH</b></span>
      </div>
      <div style="margin-top:14px;">
        ${cust.entries.map(en=>`
          <div class="invoice-entry-row ${en.paye?'paid':''}">
            <span class="ie-date">${formatDMY(en.date)}</span>
            <span class="ie-amt">${fmt(en.montant)} DH</span>
            <span class="credit-type-badge ${creditTypeClass(en.type)}">${creditTypeLabel(en.type)}</span>
            <button class="ie-toggle" data-date="${en.date}" data-idx="${en.idx}">${en.paye?'✅ خلص':'❌ ماخلصش'}</button>
          </div>`).join('')}
      </div>
    </div>
    <div class="day-sheet-actions" style="display:flex;gap:10px;">
      <button class="btn btn-gold" id="invoicePrintBtn" style="flex:1;">🖨 طباعة</button>
    </div>
  `;
  document.body.appendChild(sheet);

  requestAnimationFrame(()=>{
    overlay.classList.add('open');
    sheet.classList.add('open');
  });

  document.getElementById('invoiceSheetCloseBtn').addEventListener('click', closeInvoiceSheet);
  sheet.querySelectorAll('.ie-toggle').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      toggleInvoiceEntryPaid(name, btn.dataset.date, parseInt(btn.dataset.idx,10));
    });
  });
  document.getElementById('invoicePrintBtn').addEventListener('click', ()=> printInvoice(name, cust));
}

function buildCreditInvoiceArea(name, cust){
  const area = document.getElementById('printInvoiceArea');
  const today = new Date().toISOString().slice(0,10);
  const footerLine1 = [
    SETTINGS.patente ? `Patente : ${escapeHtml(SETTINGS.patente)}` : '',
    SETTINGS.ifNumber ? `I.F N° : ${escapeHtml(SETTINGS.ifNumber)}` : '',
    SETTINGS.rcNumber ? `RC N° : ${escapeHtml(SETTINGS.rcNumber)}` : '',
  ].filter(Boolean).join(' *** ');
  const footerLine3 = [
    SETTINGS.phone ? `Tél : ${escapeHtml(SETTINGS.phone)}` : '',
    SETTINGS.address ? escapeHtml(SETTINGS.address) : '',
  ].filter(Boolean).join(' *** ');
  area.innerHTML = `
    ${buildWatermarkHtml('CLIENT : '+name)}
    <div>
      <h2 class="pi-companyname">${escapeHtml(SETTINGS.name||'Station de Carburant')}</h2>
      ${SETTINGS.subtitle ? `<p class="pi-activity">${escapeHtml(SETTINGS.subtitle)}</p>` : ''}
    </div>
    <div class="pi-topline"></div>
    <div class="pi-titlerow">
      <div>
        <div class="pi-facture-title">FACTURE</div>
        <div class="pi-facture-num">CLIENT : ${escapeHtml(name)}</div>
      </div>
      <div class="pi-date-right">LE ${formatDMY(today)}</div>
    </div>
    <table class="pi-table">
      <thead>
        <tr><th>Date</th><th class="amt">Montant</th><th>Type</th><th>Statut</th></tr>
      </thead>
      <tbody>
        ${cust.entries.map(en=>`<tr><td>${formatDMY(en.date)}</td><td class="amt">${fmt(en.montant)} DH</td><td>${en.type==='mazot'?'مازوط':en.type==='isans'?'إيسانس':'كاش'}</td><td>${en.paye?'Payé':'Non payé'}</td></tr>`).join('')}
        <tr><td></td><td><b>Total général</b></td><td></td><td class="amt">${fmt(cust.totalAll)} DH</td></tr>
        <tr><td></td><td><b>Non payé</b></td><td></td><td class="amt">${fmt(cust.totalUnpaid)} DH</td></tr>
      </tbody>
    </table>
    <div class="pi-signature">Signé</div>
    ${buildStampHtml()}
    <div class="pi-footer">
      ${footerLine1 ? `<div>${footerLine1}</div>` : ''}
      ${SETTINGS.stationIce ? `<div class="ice-line">ICE : ${escapeHtml(SETTINGS.stationIce)}</div>` : ''}
      ${footerLine3 ? `<div>${footerLine3}</div>` : ''}
    </div>
  `;
}
function printInvoice(name, cust){
  buildCreditInvoiceArea(name, cust);
  window.print();
}
function renderHistoryPage(){
  const app = document.getElementById('viewContainer');
  app.innerHTML = `
    <section class="block">
      <div class="history-head">
        <h3>سجل الأيام المحفوظة</h3>
        <select id="historyMonthFilter" class="month-filter">
          <option value="">كل الأشهر</option>
        </select>
      </div>
      <div class="history-list" id="historyList"><span class="hist-empty">جارٍ التحميل…</span></div>
    </section>
  `;
  renderHistory();
}

async function renderHistory(){
  const container = document.getElementById('historyList');
  const filterSelect = document.getElementById('historyMonthFilter');
  if(!container) return;
  const list = (await getHistoryList()).sort().reverse();

  // remplir la liste des mois disponibles dans le filtre
  if(filterSelect){
    const months = [...new Set(list.map(d=>d.slice(0,7)))].sort().reverse();
    const monthLabel = m => {
      const [y,mo] = m.split('-');
      const noms = ['يناير','فبراير','مارس','أبريل','ماي','يونيو','يوليوز','غشت','شتنبر','أكتوبر','نونبر','دجنبر'];
      return `${noms[parseInt(mo,10)-1]} ${y}`;
    };
    filterSelect.innerHTML = '<option value="">كل الأشهر</option>' +
      months.map(m=>`<option value="${m}" ${APP.historyMonthFilter===m?'selected':''}>${monthLabel(m)}</option>`).join('');
    filterSelect.value = APP.historyMonthFilter || '';
    filterSelect.onchange = (e)=>{ APP.historyMonthFilter = e.target.value; renderHistory(); };
  }

  let filtered = APP.historyMonthFilter ? list.filter(d=>d.startsWith(APP.historyMonthFilter)) : list;

  if(filtered.length===0){
    container.innerHTML = '<span class="hist-empty">لا توجد أيام محفوظة فهاد الفترة</span>';
    return;
  }
  const shown = APP.historyMonthFilter ? filtered : filtered.slice(0,30);
  const chips = [];
  for(const date of shown){
    const raw = await safeGet('jour:'+date);
    let amt = 0;
    let creditUnpaid = 0;
    if(raw){
      try{
        const day = JSON.parse(raw);
        amt = totalMontant(day.gasoilPumps) + totalMontant(day.essencePumps);
        creditUnpaid = (day.credits||[]).filter(c=>!c.paye).reduce((s,c)=>s+num(c.montant),0);
      }catch(e){}
    }
    const creditBadge = creditUnpaid>0 ? ` <span class="amt" style="color:var(--danger)">كريدي: ${fmt(creditUnpaid)} DH</span>` : '';
    chips.push(`
      <div class="hist-chip" data-date="${date}" style="display:flex;align-items:center;gap:8px;">
        <span class="hist-chip-label" data-date="${date}" style="cursor:pointer;">${date} <span class="amt">${fmt(amt)} DH</span>${creditBadge}</span>
        <button class="btn-icon-del day-del" data-date="${date}" title="حذف">✖</button>
      </div>`);
  }
  container.innerHTML = chips.join('');
  container.querySelectorAll('.hist-chip-label').forEach(label=>{
    label.addEventListener('click', ()=>{
      openDaySheet(label.dataset.date);
    });
  });
  container.querySelectorAll('.day-del').forEach(btn=>{
    btn.addEventListener('click', async (e)=>{
      e.stopPropagation();
      const dt = btn.dataset.date;
      if(!confirm(translateText('واش متأكد بغيتي تمسح بيانات يوم ')+dt+translateText(' نهائيا؟'))) return;
      await safeDelete('jour:'+dt);
      const list = await getHistoryList();
      const next = list.filter(d=>d!==dt);
      await safeSet('jours-liste', JSON.stringify(next));
      flashStatus('✅ تم حذف بيانات يوم '+dt);
      renderHistory();
    });
  });
}

function flashStatus(msg){
  const el = document.getElementById('statusMsg');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__statusTimer);
  window.__statusTimer = setTimeout(()=>el.classList.remove('show'), 2400);
}

let __appStarted = false;
async function initApp(){
  if(__appStarted) return;
  __appStarted = true;
  await loadDay(APP.date);
  render();
}

if(isLoggedIn()){
  showApp();
} else {
  showLogin('');
}

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Save, AlertCircle, Sparkles, Heart, Globe, ArrowRight, Check } from 'lucide-react';

interface IntakeFormProps {
  onClose: () => void;
  onSuccess: () => void;
  isGuest?: boolean; // Tablet/kiosk mode for the neighbor to self-fill
  gLang?: 'EN' | 'SP' | 'FR' | 'AR' | 'HT';
  setGLang?: (lang: 'EN' | 'SP' | 'FR' | 'AR' | 'HT') => void;
}

const LANGUAGES = ["English", "Spanish", "French", "Haitian Creole", "Arabic", "Fulani", "Wolof", "Chinese (Mandarin)", "Other"];

const GOOGLE_TRANSLATE_LANGUAGES = [
  "Spanish", "French", "Haitian Creole", "Arabic", "Fulani", "Wolof", "Chinese (Mandarin)",
  "Portuguese", "Russian", "Hindi", "Bengali", "Japanese", "Korean", "Vietnamese",
  "Turkish", "Italian", "German", "Polish", "Ukrainian", "Persian", "Urdu", "Swahili",
  "Pashto", "Dari", "Somali", "Nepali", "Burmese", "Thai", "Tagalog"
];

export function IntakeForm({ onClose, onSuccess, isGuest = false, gLang: propGLang, setGLang: propSetGLang }: IntakeFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [localGLang, setLocalGLang] = useState<'EN' | 'SP' | 'FR' | 'AR' | 'HT'>('EN'); // Welcoming translation mode for the kiosk
  const gLang = propGLang || localGLang;
  const setGLang = propSetGLang || setLocalGLang;

  const [langSearch, setLangSearch] = useState('');
  const [showLanguageSuggestions, setShowLanguageSuggestions] = useState(false);
  const [hoveredPriority, setHoveredPriority] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    currentAddress: '',
    phone: '',
    email: '',
    whatsapp: '',
    emergencyContact: '',
    preferredLanguage: 'English',
    otherPreferredLanguage: '',
    otherLanguages: '',
    needLegalAssistance: '',
    hadUSLawyer: 'No',
    howHeard: '',
    volunteerAssisting: '',
    countryOfOrigin: '',
    aNumber: '',
    hasAppointment: '',
    dateOfEntry: '',
    asylumCategories: [] as string[],
    otherServices: '',
    additionalNotes: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    isGuestIntake: isGuest
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Suggested countries for auto-completion input
  const [showCountrySuggestions, setShowCountrySuggestions] = useState(false);
  const SUGGESTED_COUNTRIES = [
    "Venezuela", "Colombia", "Mauritania", "Ecuador", "Guatemala", "Honduras", 
    "El Salvador", "Mexico", "Peru", "Nicaragua", "Haiti", "Cuba", "Dominican Republic", 
    "Senegal", "Guinea", "Mali", "Ukraine", "Egypt", "Syria", "Afghanistan", 
    "Russia", "China", "India", "Turkey", "Sudan", "Eritrea", "Somalia", 
    "Democratic Republic of the Congo", "Angola", "Nigeria"
  ];
  
  const filteredCountries = SUGGESTED_COUNTRIES.filter(country => 
    formData.countryOfOrigin && 
    country.toLowerCase().includes(formData.countryOfOrigin.toLowerCase()) &&
    country.toLowerCase() !== formData.countryOfOrigin.toLowerCase()
  );

  const validateStep = (step: number) => {
    const newErrors: Record<string, string> = {};
    if (step === 1) {
      if (!formData.fullName.trim()) {
        newErrors.fullName = 
          gLang === 'EN' ? 'Full name is required' : 
          gLang === 'SP' ? 'Se requiere el nombre completo' : 
          gLang === 'FR' ? 'Nom complet requis' : 
          'الاسم الكامل مطلوب';
      }
      if (!formData.currentAddress.trim()) {
        newErrors.currentAddress = 
          gLang === 'EN' ? 'Address is required (write Shelter Name if applicable)' : 
          gLang === 'SP' ? 'Se requiere la dirección (escriba el nombre del refugio si aplica)' : 
          gLang === 'FR' ? 'Adresse requise (indiquez le nom du refuge le cas échéant)' : 
          'العنوان مطلوب (اكتب اسم الملجأ إذا كان ذلك ينطبق)';
      }
    }
    if (step === 2) {
      if (!formData.countryOfOrigin.trim()) {
        newErrors.countryOfOrigin = 
          gLang === 'EN' ? 'Country of origin is required' : 
          gLang === 'SP' ? 'Se requiere el país de origen' : 
          gLang === 'FR' ? 'Pays d\'origine requis' : 
          'بلد المنشأ مطلوب';
      }
    }
    if (step === 3) {
      if (!formData.needLegalAssistance.trim()) {
        newErrors.needLegalAssistance = 
          gLang === 'EN' ? 'Please describe if you need legal assistance' : 
          gLang === 'SP' ? 'Describa si necesita asistencia legal' : 
          gLang === 'FR' ? 'Veuillez décrire si vous avez besoin d\'aide juridique' : 
          'يرجى توضيح ما إذا كنت بحاجة للمساعدة القانونية أم لا';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(s => s + 1);
    }
  };

  const handlePrev = () => {
    setCurrentStep(s => Math.max(1, s - 1));
  };

  const handleAsylumCheck = (category: string) => {
    setFormData(prev => {
      const current = prev.asylumCategories;
      if (current.includes(category)) {
        return { ...prev, asylumCategories: current.filter(c => c !== category) };
      } else {
        return { ...prev, asylumCategories: [...current, category] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/intakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        onSuccess();
      } else {
        const errorData = await response.json();
        setErrors({ submit: errorData.message || 'Submission failed' });
      }
    } catch (err) {
      setErrors({ submit: 'Network error occurred. Awaiting database connection.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper translations dictionary
  const dictionary = {
    EN: {
      welcomeTitle: "Welcome to El Barrio Angels",
      welcomeSub: "Welcome and Intake Form",
      welcomeHeader: "You are very welcome at El Barrio Angels and the Church of St. Edward the Martyr. This is a safe space for all people. Any information you share with us will be kept confidential. Please share with us some information so that we might better serve you. All services are offered without cost or obligation.",
      privacyAssure: "Confidential legal aid, social services, and English classes",
      fullName: "What is your full name? (First name - middle name - last name)",
      currentAddress: "What is your current address? (If a shelter address, consider mail services next door)",
      phone: "What is your current phone number?",
      email: "What is your email address?",
      whatsapp: "If you use Whatsapp or other social media for communication, please share that contact.",
      emergency: "What is the name, relation, and phone number/email of your emergency contact?",
      preferredLang: "What is your preferred language?",
      otherLang: "What other languages do you speak?",
      recImm: "Recent Immigrant Details",
      immFrom: "From where did you immigrate?",
      aNumber: "Do you have an A-number (Alien Registration Number)?",
      dateEntry: "What date did you enter this country? (MM/DD/YYYY)",
      appt: "Do you have an appointment for an immigration hearing or ICE check in?",
      apptHelp: "If your check-in is at Federal Plaza, please also fill out a habeas document. A volunteer can provide this for you.",
      hearingPrompt: "Specify Date, Time & Location (e.g. June 15, 2026, 26 Federal Plaza)",
      asylumTitle: "For Asylum Seekers Only",
      asylumDesc: "The U.S. offers asylum only to people who have been persecuted because they belong to certain protected categories. Under which category or categories do you plan to request asylum?",
      legalHelp: "Do you need legal assistance? If so, what is the issue?",
      prevLawyer: "Have you ever had a lawyer in the United States?",
      otherServices: "Are there other services you are seeking that are not listed on this form?",
      anythingElse: "Is there anything else you’d like us to know?",
      howHeard: "How did you hear about us?",
      prevSec: "Previous",
      nextSec: "Next",
      submitText: "Submit Confidentially",
      successMsg: "Checking application registry...",
      cancel: "Cancel",
      stepOf: "Section PLACEHOLDER of 4",
      sec1Title: "Primary Identification & Shelter/Address",
      fullNamePlaceholder: "e.g. Maria Lucia Garcia",
      addressPlaceholder: "e.g. Plaza Shelter, 12 East 115th St, Harlem",
      shelterTip: "If shelter, we recommend noting building number or nearby mail resources.",
      dob: "Date of Birth",
      emergencyPlaceholder: "e.g. Alejandro Garcia (Brother) - +1 (212) 555-0199 or name@mail.com",
      originPlaceholder: "e.g. Venezuela, Colombia, Mauritania",
      aNumberTip: "Leave blank if unassigned. We will auto-generate an internal tracking ID code if left blank.",
      sec3Title: "Legal Claim Basis & Background",
      legalHelpPlaceholder: "Describe the main reason why you seek legal advice and asylum safety guidelines...",
      otherServicesPlaceholder: "Need help with: Clothes, food pantry reference, computer access, housing resource referral...",
      anythingElsePlaceholder: "Write family members names, specific timelines or other requests...",
      yes: "Yes",
      no: "No",
      notSure: "I don't know",
      howHeardPlaceholder: "e.g. Friend, flyer, sanctuary church, website"
    },
    SP: {
      welcomeTitle: "Bienvenidos a Ángeles de El Barrio",
      welcomeSub: "Formulario de Bienvenida y Registro",
      welcomeHeader: "Usted es muy bienvenido en Ángeles de El Barrio y la Iglesia de San Eduardo el Mártir. Este es un espacio seguro para todas las personas. Cualquier información que comparta con nosotros se mantendrá confidencial. Por favor comparta con nosotros información para que podamos servirle mejor. Todos los servicios se ofrecen sin costo ni obligación.",
      privacyAssure: "Ayuda legal confidencial, servicios sociales y clases de inglés",
      fullName: "¿Cuál es su nombre completo? (Primer nombre - segundo nombre - apellido)",
      currentAddress: "¿Cuál es su dirección actual? (Si es la dirección de un refugio, considere los servicios de correo de al lado)",
      phone: "¿Cuál es su número de teléfono actual?",
      email: "¿Cuál es su dirección de correo electrónico?",
      whatsapp: "Si utiliza Whatsapp u otras redes sociales para comunicarse, comparta ese contacto.",
      emergency: "¿Cuál es el nombre, relación y número de teléfono/correo electrónico de su contacto de emergencia?",
      preferredLang: "¿Cuál es su idioma de preferencia?",
      otherLang: "¿Qué otros idiomas habla?",
      recImm: "Detalles de Inmigrante Reciente",
      immFrom: "¿De dónde inmigró?",
      aNumber: "¿Tiene un número A (Número de Registro de Extranjero)?",
      dateEntry: "¿En qué fecha ingresó a este país? (MM/DD/AAAA)",
      appt: "¿Tiene una cita para una audiencia de inmigración o un control de ICE?",
      apptHelp: "Si su control es en Federal Plaza, también complete un documento de hábeas. Un voluntario puede proporcionarle esto.",
      hearingPrompt: "Especifique fecha, hora y lugar (ej. 15 de junio de 2026, 26 Federal Plaza)",
      asylumTitle: "Solo para Solicitantes de Asilo",
      asylumDesc: "Los EE. UU. ofrecen asilo solo a las personas que han sido perseguidas debido a que pertenecen a ciertas categorías protegidas. ¿Bajo qué categoría o categorías planea solicitar asilo?",
      legalHelp: "¿Necesita asistencia legal? Si es así, ¿cuál es el problema?",
      prevLawyer: "¿Alguna vez ha tenido un abogado en los Estados Unidos?",
      otherServices: "¿Hay otros servicios que esté buscando que no figuren en este formulario?",
      anythingElse: "¿Hay algo más que le gustaría que supiéramos?",
      howHeard: "¿Cómo se enteró de nosotros?",
      prevSec: "Anterior",
      nextSec: "Siguiente",
      submitText: "Enviar de manera confidencial",
      successMsg: "Verificando el registro de la solicitud...",
      cancel: "Cancelar",
      stepOf: "Sección PLACEHOLDER de 4",
      sec1Title: "Identificación Primaria y Dirección",
      fullNamePlaceholder: "ej. María Lucía García",
      addressPlaceholder: "ej. Refugio Plaza, Calle 115 Este, Harlem",
      shelterTip: "Si es un refugio, recomendamos anotar el número de edificio o recursos de correspondencia cercanos.",
      dob: "Fecha de Nacimiento",
      emergencyPlaceholder: "ej. Alejandro García (Hermano) - +1 (212) 555-0199 o name@mail.com",
      originPlaceholder: "ej. Venezuela, Colombia, Mauritania",
      aNumberTip: "Deje en blanco si no está asignado. Generaremos automáticamente un código de seguimiento interno.",
      sec3Title: "Base del Reclamo Legal y Antecedentes",
      legalHelpPlaceholder: "Describa el motivo principal por el que busca asesoramiento legal y pautas de seguridad de asilo...",
      otherServicesPlaceholder: "Asistencia adicional: Ropa, despensa de comida, acceso a computadoras, referencia de vivienda...",
      anythingElsePlaceholder: "Escriba nombres de familiares, cronorogramas específicos u otras peticiones...",
      yes: "Sí",
      no: "No",
      notSure: "No sé",
      howHeardPlaceholder: "ej. Amigo, folleto, iglesia santuario, sitio web"
    },
    FR: {
      welcomeTitle: "Bienvenue chez El Barrio Angels",
      welcomeSub: "Formulaire d'Accueil et d'Inscription",
      welcomeHeader: "Vous êtes les bienvenus chez El Barrio Angels et à l'Église de St. Edward the Martyr. C'est un espace sûr pour tous. Toutes les informations que vous partagerez resteront confidentielles. Veuillez partager quelques informations pour nous aider à mieux vous servir. Tous nos services sont entièrement gratuits et sans obligation.",
      privacyAssure: "Aide juridique confidentielle, services sociaux et cours d'anglais",
      fullName: "Quel est votre nom complet? (Prénom - second prénom - nom de famille)",
      currentAddress: "Quelle est votre adresse actuelle? (Si c'est un refuge, considérez le service de courrier à côté)",
      phone: "Quel est votre numéro de téléphone actuel?",
      email: "Quelle est votre adresse e-mail?",
      whatsapp: "Si vous utilisez Whatsapp ou des réseaux sociaux, veuillez indiquer ce contact.",
      emergency: "Quel est le nom, la relation et le téléphone/e-mail de votre contact d'urgence?",
      preferredLang: "Quelle est votre langue de préférence?",
      otherLang: "Quelles autres langues parlez-vous?",
      recImm: "Détails d'Immigrant Récent",
      immFrom: "De quel pays avez-vous immigré?",
      aNumber: "Avez-vous un numéro A (Numéro d'enregistrement d'étranger)?",
      dateEntry: "À quelle date êtes-vous entré dans ce pays? (MM/JJ/AAAA)",
      appt: "Avez-vous un rendez-vous pour une audience d'immigration ou un contrôle ICE?",
      apptHelp: "Si votre contrôle est à Federal Plaza, veuillez également remplir un document d'habeas. Un bénévole peut vous aider.",
      hearingPrompt: "Spécifiez la date, l'heure et le lieu (ex: 15 juin 2026, 26 Federal Plaza)",
      asylumTitle: "Pour les Demandeurs d'Asile Uniquement",
      asylumDesc: "Les États-Unis offrent l'asile uniquement aux personnes persécutées en raison de catégories protégées. Pour quelles catégories demandez-vous l'asile?",
      legalHelp: "Avez-vous besoin d'une assistance juridique? Si oui, quel est le problème?",
      prevLawyer: "Avez-vous déjà eu un avocat aux États-Unis?",
      otherServices: "Y a-t-il d'autres services que vous recherchez qui ne sont pas listés?",
      anythingElse: "Y a-t-il autre chose que vous aimeriez que nous sachions?",
      howHeard: "Comment avez-vous entendu parler de nous?",
      prevSec: "Précédent",
      nextSec: "Suivant",
      submitText: "Soumettre Confidentiellement",
      successMsg: "Vérification de l'enregistrement de l'application...",
      cancel: "Annuler",
      stepOf: "Section PLACEHOLDER sur 4",
      sec1Title: "Identification Principale & Hébergement/Adresse",
      fullNamePlaceholder: "ex: Maria Lucia Garcia",
      addressPlaceholder: "ex: Abri Plaza, 12 East 115th St, Harlem",
      shelterTip: "S'il s'agit d'un refuge, nous recommandons de noter le numéro de bâtiment ou les services postaux à côté.",
      dob: "Date de Naissance",
      emergencyPlaceholder: "ex: Alejandro Garcia (Frère) - +1 (212) 555-0199 ou name@mail.com",
      originPlaceholder: "ex: Venezuela, Colombie, Mauritanie",
      aNumberTip: "Laissez vide si non assigné. Nous générerons automatiquement un code de suivi interne.",
      sec3Title: "Base de la Demande d'Asile & Antécédents",
      legalHelpPlaceholder: "Décrivez la raison principale de votre recherche d'aide juridique...",
      otherServicesPlaceholder: "Aide requise: Vêtements, banque alimentaire, accès ordinateur, aide au logement...",
      anythingElsePlaceholder: "Écrivez les noms des membres de la famille, délais spécifiques ou autres requêtes...",
      yes: "Oui",
      no: "Non",
      notSure: "Je ne sais pas",
      howHeardPlaceholder: "ex: Ami, dépliant, église sanctuaire, site web"
    },
    AR: {
      welcomeTitle: "مرحباً بكم في ملائكة إل باريو",
      welcomeSub: "استمارة الترحيب والتسجيل",
      welcomeHeader: "أهلاً وسهلاً بكم في ملائكة إل باريو وكنيسة القديس إدوارد الشهيد. هذا مساحة آمنة لجميع الناس. سيتم الحفاظ على سرية أي معلومات تشاركها معنا. يرجى تزويدنا ببعض المعلومات لنتمكن من خدمتكم بشكل أفضل. تقدم جميع الخدمات مجاناً وبدون أي التزام.",
      privacyAssure: "مساعدة قانونية سرية، وخدمات اجتماعية، ودورات لغة إنجليزية",
      fullName: "ما هو اسمك الكامل؟ (الاسم الأول - الاسم الأوسط - اسم العائلة)",
      currentAddress: "ما هو عنوانك الحالي؟ (إذا كان عنوان ملجأ، فيرجى كتابة اسم كنيسة أو مركز بريد مجاور)",
      phone: "ما هو رقم هاتفك الحالي؟",
      email: "ما هو عنوان بريدك الإلكتروني؟",
      whatsapp: "إذا كنت تستخدم واتساب أو وسائل التواصل الاجتماعي للتواصل، يرجى مشاركتنا هذا الحساب.",
      emergency: "ما هو الاسم والقرابة ورقم الهاتف/البريد الإلكتروني لجهة الاتصال في حالات الطوارئ؟",
      preferredLang: "ما هي لغتك المفضلة؟",
      otherLang: "ما هي اللغات الأخرى التي تتحدثها؟",
      recImm: "تفاصيل المهاجرين الجدد",
      immFrom: "من أين هاجرت؟",
      aNumber: "هل لديك رقم تسجيل أجنبي (A-Number)؟",
      dateEntry: "ما هو تاريخ دخولك هذا البلد؟ (الشهر/اليوم/السنة)",
      appt: "هل لديك موعد لجلسة استماع للهجرة أو تسجيل وصول مع ICE؟",
      apptHelp: "إذا كانت جلسة الاستماع في فيدرال بلازا، فيرجى أيضاً بملء وثيقة هابيس كوربوس. يمكن لمتطوع تزويدك بذلك.",
      hearingPrompt: "حدد التاريخ والوقت والمكان (مثال: 15 يونيو 2026، 26 فيدرال بلازا)",
      asylumTitle: "لطالبي اللجوء فقط",
      asylumDesc: "تقدم الولايات المتحدة اللجوء فقط للأشخاص الذين تعرضوا للاضطهاد بسبب فئات محمية. ما هي الفئة أو الفئات التي تنوي طلب اللجوء بناءً عليها؟",
      legalHelp: "هل تحتاج إلى مساعدة قانونية؟ إذا كانت الإجابة نعم، ما هي المشكلة؟",
      prevLawyer: "هل سبق لك الاستعانة بمحامٍ في الولايات المتحدة؟",
      otherServices: "هل هناك خدمات أخرى تبحث عنها وغير مدرجة في هذه الاستمارة؟",
      anythingElse: "هل هناك أي شيء آخر تود منا معرفته؟",
      howHeard: "كيف سمعت عنا؟",
      prevSec: "السابق",
      nextSec: "التالي",
      submitText: "إرسال بسرية تامة",
      successMsg: "جاري التحقق من سجلات المسجلين...",
      cancel: "إلغاء",
      stepOf: "القسم PLACEHOLDER من أصل 4",
      sec1Title: "الهوية الأساسية ومكان الإقامة/العنوان",
      fullNamePlaceholder: "مثال: ماريا لوسيا غارسيا",
      addressPlaceholder: "مثال: ملجأ بلازا، 12 شارع 115 شرق، هارلم",
      shelterTip: "إذا كان ملجأ، فنوصي بتدوين رقم المبنى وتفاصيل البريد القريب.",
      dob: "تاريخ الولادة",
      emergencyPlaceholder: "مثال: أليخاندرو غارسيا (أخ) - +1 (212) 555-0199 أو البريد الإلكتروني",
      originPlaceholder: "مثال: فنزويلا، كولومبيا، موريتانيا",
      aNumberTip: "اتركه فارغاً إذا لم يكن مخصصاً. سنقوم بإنشاء رمز تتبع داخلي تلقائياً.",
      sec3Title: "أساس الادعاء القانوني والخلفية",
      legalHelpPlaceholder: "يرجى وصف السبب الرئيسي لطلب المساعدة القانونية وإرشادات أمان اللجوء...",
      otherServicesPlaceholder: "بحاجة للمساعدة في: ملابس، مرجع طعام، وصول للحاسوب، إحالة مسكن...",
      anythingElsePlaceholder: "اكتب أسماء أفراد العائلة، المواعيد المحددة أو طلبات أخرى...",
      yes: "نعم",
      no: "لا",
      notSure: "لا أعلم",
      howHeardPlaceholder: "مثال: صديق، منشور، كنيسة ملجأ، موقع إلكتروني"
    }
  };

  const trans = dictionary[gLang];

  const ASYLUM_OPTIONS = [
    { value: "Race", label: gLang === 'EN' ? "Race" : gLang === 'SP' ? "Raza" : gLang === 'FR' ? "Race" : "العرق" },
    { value: "Religion", label: gLang === 'EN' ? "Religion" : gLang === 'SP' ? "Religión" : gLang === 'FR' ? "Religion" : "الدين" },
    { value: "Nationality", label: gLang === 'EN' ? "Nationality" : gLang === 'SP' ? "Nacionalidad" : gLang === 'FR' ? "Nationalité" : "الجنسية" },
    { value: "Membership in a particular social group", label: gLang === 'EN' ? "Membership in a Particular Social group" : gLang === 'SP' ? "Membresía en un grupo social determinado" : gLang === 'FR' ? "Appartenance à un groupe social particulier" : "عضوية فئة اجتماعية معينة" },
    { value: "Political opinion", label: gLang === 'EN' ? "Political Opinion" : gLang === 'SP' ? "Opinión política" : gLang === 'FR' ? "Opinion politique" : "الرأي السياسي" }
  ];

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 md:p-12 overflow-y-auto ${isGuest ? 'bg-[#f4f3ef]' : 'bg-ink/60 backdrop-blur-sm'}`}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.98, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 15 }}
        className="bg-bg w-full max-w-5xl h-full max-h-[92vh] overflow-hidden flex flex-col border border-ink shadow-2xl relative font-mono text-ink"
        dir={gLang === 'AR' ? 'rtl' : 'ltr'}
      >
        {/* Welcome Kiosk Banner */}
        <div className="border-b border-ink px-6 py-4 flex items-center justify-between bg-ink/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-ink flex items-center justify-center text-bg">
              <Heart size={20} className="fill-current text-white text-bg" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-serif italic font-bold leading-tight flex items-center gap-2">
                <span>{trans.welcomeTitle}</span>
                <span className="text-xs uppercase tracking-widest font-mono bg-amber-500/10 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded">
                  {isGuest ? 'Kiosk / Self-Register' : 'Staff Admin Intake'}
                </span>
              </h2>
              <p className="text-xs opacity-75 font-mono">{trans.welcomeSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Language Translation switch */}
            <div className="flex border border-ink overflow-hidden rounded bg-bg text-xs font-bold shrink-0">
              {(['EN', 'SP', 'FR', 'AR'] as const).map((lang) => (
                <button 
                  type="button" 
                  key={lang}
                  onClick={() => setGLang(lang)} 
                  className={`px-3 py-1.5 flex items-center gap-1 border-r border-ink last:border-0 ${gLang === lang ? 'bg-ink text-bg' : 'hover:bg-ink/5'}`}
                >
                  <Globe size={10} /> {lang === 'EN' ? 'EN' : lang === 'SP' ? 'ES' : lang === 'FR' ? 'FR' : 'AR'}
                </button>
              ))}
            </div>

            <button onClick={onClose} className="p-2 hover:bg-ink/5 rounded-full transition-all">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Informational Welcome Message Step */}
        {currentStep === 1 && (
          <div className="p-6 bg-amber-400/5 text-amber-950 border-b border-ink/10 flex items-start gap-3 text-xs md:text-xs leading-relaxed">
            <Heart size={16} className="text-amber-700 animate-pulse flex-shrink-0 mt-0.5" />
            <div>
              <p>{trans.welcomeHeader}</p>
              <p className="text-xs mt-1 text-ink/65 italic flex items-center gap-1.5">
                <Sparkles size={11} className="text-amber-500" />
                {trans.privacyAssure}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-5">
          
          {/* Step indicators */}
          <div className="flex items-center gap-2 pb-4 border-b border-ink/5">
            {[1, 2, 3, 4].map((num) => (
              <div key={num} className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${currentStep === num ? 'bg-ink text-bg border-ink' : currentStep > num ? 'bg-ink/10 text-ink border-transparent' : 'border-ink/20 opacity-50'}`}>
                  {currentStep > num ? <Check size={10} /> : num}
                </div>
                {num < 4 && <div className={`w-8 h-[1px] ${currentStep > num ? 'bg-ink' : 'bg-ink/15'}`} />}
              </div>
            ))}
            <span className="ml-auto text-xs uppercase font-bold tracking-wider opacity-60">
              {trans.stepOf.replace("PLACEHOLDER", currentStep.toString())}
            </span>
          </div>

          {/* Core Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h3 className="col-header border-b border-ink/10 pb-1.5 flex items-center gap-1.5">
                <span>01. {trans.sec1Title}</span>
              </h3>
              
              <div>
                <label className="block text-xs uppercase font-bold mb-1.5">
                  {trans.fullName} <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className={`w-full bg-transparent border ${errors.fullName ? 'border-red-500' : 'border-ink'} px-4 py-2.5 text-sm font-mono focus:ring-1 focus:ring-ink outline-none bg-ink/5`}
                  placeholder={trans.fullNamePlaceholder}
                />
                {errors.fullName && <p role="alert" className="text-red-500 text-xs mt-1 font-mono italic">{errors.fullName}</p>}
              </div>

              <div>
                <label className="block text-xs uppercase font-bold mb-1.5">
                  {trans.currentAddress} <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text"
                  required
                  value={formData.currentAddress}
                  onChange={(e) => setFormData({...formData, currentAddress: e.target.value})}
                  className={`w-full bg-transparent border ${errors.currentAddress ? 'border-red-500' : 'border-ink'} px-4 py-2.5 text-sm font-mono focus:ring-1 focus:ring-ink outline-none`}
                  placeholder={trans.addressPlaceholder}
                />
                {errors.currentAddress && <p role="alert" className="text-red-500 text-xs mt-1 font-mono italic">{errors.currentAddress}</p>}
                <p className="text-xs opacity-60 italic mt-1 font-mono block">
                  * {trans.shelterTip}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase font-bold mb-1.5">{trans.dob} <span className="text-red-500">*</span></label>
                  <input 
                    type="date"
                    required
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
                    className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-bold mb-1.5">{trans.phone}</label>
                  <input 
                    type="tel" 
                    value={formData.phone} 
                    onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                    placeholder="+1 (917) 000-0000"
                    className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase font-bold mb-1.5">{trans.email}</label>
                  <input 
                    type="email" 
                    value={formData.email} 
                    onChange={(e) => setFormData({...formData, email: e.target.value})} 
                    placeholder="name@example.com"
                    className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-bold mb-1.5">{trans.whatsapp}</label>
                  <input 
                    type="text" 
                    value={formData.whatsapp} 
                    onChange={(e) => setFormData({...formData, whatsapp: e.target.value})} 
                    placeholder="+58 412 123 4567"
                    className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-bold mb-1.5">{trans.emergency}</label>
                <textarea 
                  rows={2}
                  value={formData.emergencyContact} 
                  onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})} 
                  placeholder={trans.emergencyPlaceholder}
                  className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none" 
                />
              </div>
            </div>
          )}

          {/* Immigration Status & Appt Details */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h3 className="col-header border-b border-ink/10 pb-1.5">02. {trans.recImm}</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase font-bold mb-1.5">
                    {trans.immFrom} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input 
                      type="text"
                      required
                      value={formData.countryOfOrigin}
                      onChange={(e) => {
                        setFormData({...formData, countryOfOrigin: e.target.value});
                        setShowCountrySuggestions(true);
                      }}
                      onFocus={() => setShowCountrySuggestions(true)}
                      onBlur={() => setTimeout(() => setShowCountrySuggestions(false), 200)}
                      className={`w-full bg-transparent border ${errors.countryOfOrigin ? 'border-red-500' : 'border-ink'} px-4 py-2 text-sm font-mono focus:ring-1 focus:ring-ink outline-none`}
                      placeholder={gLang === 'EN' ? "e.g. Venezuela, Colombia, Mauritania" : "ej. Venezuela, Colombia, Mauritania"}
                    />
                    {showCountrySuggestions && filteredCountries.length > 0 && (
                      <div className="absolute left-0 right-0 z-50 mt-1 max-h-40 overflow-y-auto bg-white border border-slate-350 shadow-lg rounded-md divide-y divide-slate-100">
                        {filteredCountries.map((country) => (
                          <button
                            key={country}
                            type="button"
                            onClick={() => {
                              setFormData({...formData, countryOfOrigin: country});
                              setShowCountrySuggestions(false);
                            }}
                            className="w-full text-left px-3.5 py-2 text-xs font-mono text-slate-800 hover:bg-slate-100 transition-colors block cursor-pointer"
                          >
                            {country}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.countryOfOrigin && <p role="alert" className="text-red-500 text-xs mt-1 font-mono italic">{errors.countryOfOrigin}</p>}
                </div>
                <div>
                  <label className="block text-xs uppercase font-bold mb-1.5">
                    {trans.dateEntry}
                  </label>
                  <input 
                    type="text"
                    value={formData.dateOfEntry}
                    onChange={(e) => setFormData({...formData, dateOfEntry: e.target.value})}
                    placeholder="YYYY-MM-DD or MM/DD/YYYY"
                    className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-bold mb-1.5">
                  {trans.aNumber}
                </label>
                <input 
                  type="text"
                  value={formData.aNumber}
                  onChange={(e) => setFormData({...formData, aNumber: e.target.value})}
                  className="w-full bg-transparent border border-ink px-4 py-2.5 text-sm font-mono outline-none uppercase bg-ink/5"
                  placeholder="e.g. A-123-456-789"
                />
                <p className="text-xs opacity-60 italic mt-1 font-mono">
                  {gLang === 'EN' ? "* Leave blank if unassigned. We will auto-generate an internal tracking ID code if left blank." : "* Deje en blanco si no está asignado. Generaremos automáticamente un código de seguimiento interno."}
                </p>
              </div>

              <div>
                <label className="block text-xs uppercase font-bold mb-1.5 flex justify-between">
                  <span>{trans.appt}</span>
                </label>
                <input 
                  type="text"
                  value={formData.hasAppointment}
                  onChange={(e) => setFormData({...formData, hasAppointment: e.target.value})}
                  className="w-full bg-transparent border border-ink px-4 py-2.5 text-sm font-mono outline-none"
                  placeholder={trans.hearingPrompt}
                />
                
                {/* Federal Plaza live alarm warning banner (Highly professional contextual validation) */}
                {formData.hasAppointment.toLowerCase().includes("federal plaza") && (
                  <div className="mt-3 p-3 bg-red-500/10 border border-red-500 text-red-700 text-xs flex items-start gap-2 rounded">
                    <AlertCircle size={16} className="text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold underline uppercase">🚨 FEDERAL PLAZA COURT HEARING ALERT 🚨</p>
                      <p>{trans.apptHelp}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase font-bold mb-1.5">{trans.preferredLang}</label>
                  <select 
                    value={formData.preferredLanguage}
                    onChange={(e) => setFormData({...formData, preferredLanguage: e.target.value})}
                    className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none"
                  >
                    {LANGUAGES.map(l => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                  
                  {formData.preferredLanguage === 'Other' && (
                    <div className="mt-2.5">
                      <label className="block text-xs uppercase font-bold mb-1 opacity-60">Please specify your preferred language *</label>
                      <input
                        type="text"
                        required
                        value={formData.otherPreferredLanguage || ''}
                        onChange={(e) => setFormData({...formData, otherPreferredLanguage: e.target.value})}
                        placeholder="e.g. Russian, Mixtec, Turkish"
                        className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none"
                      />
                    </div>
                  )}
                </div>
                <div className="relative">
                  <label className="block text-xs uppercase font-bold mb-1.5">{trans.otherLang}</label>
                  <input 
                    type="text" 
                    value={formData.otherLanguages} 
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({...formData, otherLanguages: val});
                      const parts = val.split(',');
                      const lastPart = parts[parts.length - 1].trim();
                      setLangSearch(lastPart);
                      setShowLanguageSuggestions(lastPart.length > 0);
                    }} 
                    onFocus={() => {
                      const parts = formData.otherLanguages.split(',');
                      const lastPart = parts[parts.length - 1].trim();
                      setLangSearch(lastPart);
                      if (lastPart.length > 0) setShowLanguageSuggestions(true);
                    }}
                    placeholder="e.g. Spanish, French, Wolof"
                    className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none" 
                  />
                  {showLanguageSuggestions && langSearch.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-[#ffffff] border border-zinc-300 text-zinc-900 rounded max-h-48 overflow-y-auto shadow-lg font-mono text-[10.5px]">
                      {GOOGLE_TRANSLATE_LANGUAGES
                        .filter(l => l.toLowerCase().includes(langSearch.toLowerCase()))
                        .filter(l => {
                          const currentLangs = formData.otherLanguages.toLowerCase().split(',').map(s => s.trim());
                          return !currentLangs.includes(l.toLowerCase());
                        })
                        .map(lang => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => {
                              const parts = formData.otherLanguages.split(',');
                              parts.pop(); // remove last searching part
                              parts.push(lang);
                              const nextVal = parts.map(p => p.trim()).filter(Boolean).join(', ') + ', ';
                              setFormData({...formData, otherLanguages: nextVal});
                              setLangSearch('');
                              setShowLanguageSuggestions(false);
                            }}
                            className="w-full text-left px-3 py-1.5 hover:bg-zinc-100 uppercase font-bold text-slate-800 border-b border-zinc-150 last:border-0 cursor-pointer"
                          >
                            + {lang}
                          </button>
                        ))
                      }
                    </div>
                  )}
                  {/* Quick selection tags */}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {["Spanish", "French", "Haitian Creole", "Arabic", "Fulani", "Wolof", "Chinese (Mandarin)"].map(tl => {
                      const included = formData.otherLanguages.toLowerCase().split(',').map(s => s.trim()).includes(tl.toLowerCase());
                      return (
                        <button
                          key={tl}
                          type="button"
                          onClick={() => {
                            const parts = formData.otherLanguages.split(',').map(p => p.trim()).filter(Boolean);
                            if (included) {
                              const filtered = parts.filter(p => p.toLowerCase() !== tl.toLowerCase());
                              setFormData({...formData, otherLanguages: filtered.join(', ') + (filtered.length > 0 ? ', ' : '')});
                            } else {
                              parts.push(tl);
                              setFormData({...formData, otherLanguages: parts.join(', ') + ', '});
                            }
                          }}
                          className={`text-xs font-bold uppercase py-0.5 px-2 rounded border focus:outline-none transition-all ${included ? 'bg-indigo-950 text-white border-indigo-950' : 'bg-transparent border-slate-350 hover:bg-slate-200 text-slate-650'}`}
                        >
                          {included ? `✓ ${tl}` : `+ ${tl}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Legal Help Details & Asylum Categories */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h3 className="col-header border-b border-ink/10 pb-1.5">03. {gLang === 'EN' ? "Legal Claim Basis & Background" : "Base del Reclamo Legal y Antecedentes"}</h3>
              
              <div>
                <label className="block text-xs uppercase font-bold mb-1.5">
                  {trans.legalHelp} <span className="text-red-500">*</span>
                </label>
                <textarea 
                  required
                  rows={3}
                  value={formData.needLegalAssistance}
                  onChange={(e) => setFormData({...formData, needLegalAssistance: e.target.value})}
                  className={`w-full bg-transparent border ${errors.needLegalAssistance ? 'border-red-500' : 'border-ink'} p-3.5 text-sm font-mono outline-none`}
                  placeholder={gLang === 'EN' ? "Describe the main reason why you seek legal advice and asylum safety guidelines..." : "Describa el motivo principal por el que busca asesoramiento legal y pautas de seguridad de asilo..."}
                />
                {errors.needLegalAssistance && <p role="alert" className="text-red-500 text-xs mt-1 font-mono italic">{errors.needLegalAssistance}</p>}
              </div>

              <div>
                <label className="block text-xs uppercase font-bold mb-1.5">{trans.prevLawyer}</label>
                <div className="flex gap-4">
                  {["Yes", "No", "Don't Know"].map((ans) => (
                    <label key={ans} className="flex items-center gap-2 text-xs font-bold uppercase pointer cursor-pointer">
                      <input 
                        type="radio" 
                        name="hadUSLawyerRadio" 
                        value={ans} 
                        checked={formData.hadUSLawyer === ans} 
                        onChange={(e) => setFormData({...formData, hadUSLawyer: e.target.value})}
                        className="accent-ink"
                      />
                      <span>{gLang === 'EN' ? ans : ans === 'Yes' ? 'Sí' : ans === 'No' ? 'No' : 'No Sé'}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Asylum Categories Checkboxes from attached PDF */}
              <div className="p-4 bg-ink/5 border border-ink/10 rounded">
                <span className="block text-xs uppercase font-bold mb-2 flex items-center gap-1.5">
                  <Sparkles size={12} className="text-amber-600" />
                  <span>{trans.asylumTitle}</span>
                </span>
                <p className="text-xs opacity-75 mb-4 leading-relaxed font-mono">
                  {trans.asylumDesc}
                </p>

                <div className="grid grid-cols-1 gap-2.5">
                  {ASYLUM_OPTIONS.map((opt) => {
                    const isChecked = formData.asylumCategories.includes(opt.value);
                    return (
                      <div 
                        key={opt.value} 
                        onClick={() => handleAsylumCheck(opt.value)}
                        className={`flex items-center gap-3 p-3 border rounded transition-all cursor-pointer ${isChecked ? 'bg-ink text-bg border-ink' : 'bg-bg border-ink/15 hover:bg-ink/5'}`}
                      >
                        <div className={`w-4.5 h-4.5 border flex items-center justify-center rounded-sm ${isChecked ? 'border-bg' : 'border-ink'}`}>
                          {isChecked && <Check size={12} strokeWidth={3} />}
                        </div>
                        <span className="text-xs font-bold uppercase">{opt.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Social referrals & submission */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h3 className="col-header border-b border-ink/10 pb-1.5">04. {gLang === 'EN' ? "Referrals & Additional Services" : "Referencias y Servicios Adicionales"}</h3>
              
              <div>
                <label className="block text-xs uppercase font-bold mb-1.5">
                  {trans.howHeard}
                </label>
                <input 
                  type="text"
                  value={formData.howHeard}
                  onChange={(e) => setFormData({...formData, howHeard: e.target.value})}
                  className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none"
                  placeholder={gLang === 'EN' ? "e.g. Friend, flyer, sanctuary church, website" : "ej. Amigo, folleto, iglesia santuario, sitio web"}
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-bold mb-1.5">
                  {isGuest ? "Name of volunteer assisting you (if known)" : "Name of volunteer assisting neighbor"}
                </label>
                <input 
                  type="text"
                  value={formData.volunteerAssisting || ''}
                  onChange={(e) => setFormData({...formData, volunteerAssisting: e.target.value})}
                  className="w-full bg-transparent border border-ink px-4 py-2 text-sm font-mono outline-none"
                  placeholder={isGuest ? "Leave blank if wrapping up on your own" : "Write staff or volunteer member name"}
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-bold mb-1.5">
                  {trans.otherServices}
                </label>
                <textarea 
                  rows={2}
                  value={formData.otherServices}
                  onChange={(e) => setFormData({...formData, otherServices: e.target.value})}
                  className="w-full bg-transparent border border-ink px-4 py-2.5 text-sm font-mono outline-none"
                  placeholder={gLang === 'EN' ? "Need help with: Clothes, food pantry reference, computer access, housing resource referral..." : "Asistencia adicional: Ropa, despensa de comida, acceso a computadoras, referencia de vivienda..."}
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-bold mb-1.5">
                  {trans.anythingElse}
                </label>
                <textarea 
                  rows={3}
                  value={formData.additionalNotes}
                  onChange={(e) => setFormData({...formData, additionalNotes: e.target.value})}
                  className="w-full bg-transparent border border-ink px-4 py-2.5 text-sm font-mono outline-none"
                  placeholder={gLang === 'EN' ? "Write family members names, specific timelines or other requests..." : "Escriba nombres de familiares, cronorogramas específicos u otras peticiones..."}
                />
              </div>

              {/* Operator Only priority choices */}
              {!isGuest && (
                <div className="p-4 bg-ink/5 border border-ink/15 rounded space-y-3">
                  <span className="block text-xs uppercase font-bold text-ink/75">Only for volunteers to fill</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase font-bold opacity-60 mb-2">Administrative Priority</label>
                      <div className="flex gap-2 font-mono">
                        {[
                          { value: 'low', label: 'Low' },
                          { value: 'medium', label: 'Medium' },
                          { value: 'high', label: 'High' }
                        ].map((p) => (
                          <button
                            key={p.value}
                            type="button"
                            onMouseEnter={() => setHoveredPriority(p.value)}
                            onMouseLeave={() => setHoveredPriority(null)}
                            onClick={() => setFormData({...formData, priority: p.value as any})}
                            className={`flex-1 py-1.5 px-3 border text-xs font-bold uppercase transition-all rounded ${formData.priority === p.value ? 'bg-indigo-950 text-white border-indigo-950 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100' : 'bg-transparent border-slate-350 hover:bg-slate-200'}`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="text-xs min-h-[46px] flex items-center bg-zinc-50 border border-zinc-200 rounded p-2 text-slate-700 font-mono">
                      {hoveredPriority === 'high' ? (
                        <span className="text-red-700 font-bold transition-opacity duration-150 animate-pulse">
                          ⚠️ High: only to be chosen for a fast-approaching submission/court date (2 weeks or under) or for other emergencies.
                        </span>
                      ) : hoveredPriority === 'medium' ? (
                        <span>Medium: Routine asylum filings with moderate timelines.</span>
                      ) : hoveredPriority === 'low' ? (
                        <span>Low: General assistance requests without urgent timelines.</span>
                      ) : (
                        <span className="opacity-60">* Hover over priority levels to see criteria or select to assign case triage status.</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {errors.submit && (
            <div className="p-4 border border-red-500 bg-red-500/5 text-red-500 flex items-center gap-3">
              <AlertCircle size={18} />
              <span className="text-xs font-mono">{errors.submit}</span>
            </div>
          )}
        </form>

        {/* Footer actions */}
        <div className="border-t border-ink p-6 flex justify-between bg-bg/50">
          <button 
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold uppercase tracking-wider hover:bg-ink/5 border border-transparent font-mono"
          >
            {gLang === 'EN' ? 'Cancel' : 'Cancelar'}
          </button>

          <div className="flex gap-4">
            {currentStep > 1 && (
              <button 
                type="button" 
                onClick={handlePrev}
                className="px-5 py-2 border border-ink text-xs font-bold uppercase tracking-wider hover:bg-ink/5 font-mono"
              >
                {trans.prevSec}
              </button>
            )}

            {currentStep < 4 ? (
              <button 
                type="button" 
                onClick={handleNext}
                className="px-6 py-2 bg-ink text-bg text-xs font-bold uppercase tracking-wider flex items-center gap-1 hover:opacity-90 font-mono"
              >
                <span>{trans.nextSec}</span>
                <ArrowRight size={12} />
              </button>
            ) : (
              <button 
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-8 py-2 bg-ink text-bg text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:opacity-90 disabled:opacity-50 font-mono shadow-md"
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

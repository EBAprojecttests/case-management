
const COUNTRIES = ['Afghanistan','Albania','Algeria','Angola','Argentina','Armenia','Azerbaijan','Bangladesh','Belarus','Bolivia','Brazil','Burkina Faso','Burundi','Cambodia','Cameroon','Chad','Chile','China','Colombia','Congo','Costa Rica','Cuba','Dominican Republic','DR Congo','Ecuador','Egypt','El Salvador','Eritrea','Ethiopia','Gambia','Georgia','Ghana','Guatemala','Guinea','Guinea-Bissau','Haiti','Honduras','India','Indonesia','Iran','Iraq','Ivory Coast','Jamaica','Jordan','Kazakhstan','Kenya','Kosovo','Lebanon','Liberia','Libya','Mali','Mauritania','Mexico','Moldova','Morocco','Mozambique','Myanmar','Nepal','Nicaragua','Niger','Nigeria','Pakistan','Palestine','Panama','Paraguay','Peru','Philippines','Russia','Rwanda','Senegal','Sierra Leone','Somalia','South Sudan','Sri Lanka','Sudan','Syria','Tanzania','Togo','Turkey','Uganda','Ukraine','Uruguay','Venezuela','Vietnam','Yemen','Zambia','Zimbabwe'];

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Save, AlertCircle, Sparkles, Heart, Globe, ArrowRight, Check, Shield, HelpCircle } from 'lucide-react';

interface MergedIntakeFormProps {
  onClose: () => void;
  onSuccess: () => void;
  isGuest?: boolean;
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

export function MergedIntakeForm({ onClose, onSuccess, isGuest = false, gLang: propGLang, setGLang: propSetGLang }: MergedIntakeFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [localGLang, setLocalGLang] = useState<'EN' | 'SP' | 'FR' | 'AR' | 'HT'>('EN');
  const gLang = propGLang || localGLang;
  const setGLang = propSetGLang || setLocalGLang;

  const [langSearch, setLangSearch] = useState('');
  const [showLanguageSuggestions, setShowLanguageSuggestions] = useState(false);
  const [hoveredPriority, setHoveredPriority] = useState<string | null>(null);
  const [countryQuery, setCountryQuery] = useState('');
  const [showCountrySuggestions, setShowCountrySuggestions] = useState(false);
  const countrySuggestions = Array.isArray(COUNTRIES) ? COUNTRIES.filter(c => countryQuery.length >= 2 && c.toLowerCase().startsWith(countryQuery.toLowerCase())).slice(0, 6) : [];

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
    relationshipStatus: 'single',
    otherRelationshipStatus: '',
    socialServicesHelpCategory: 'housing',
    otherSocialServicesHelp: '',
    isGuestIntake: isGuest,
    selectedServices: ['legal-aid', 'social-services']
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
      if (!formData.needLegalAssistance.trim()) {
        newErrors.needLegalAssistance = 
          gLang === 'EN' ? 'Please describe what legal assistance is needed' : 
          gLang === 'SP' ? 'Describa qué asistencia legal se necesita' : 
          gLang === 'FR' ? 'Veuillez décrire l\'aide juridique requise' : 
          'يرجى وصف المساعدة القانونية المطلوبة';
      }
    }
    if (step === 3) {
      if (!formData.socialServicesHelpCategory) {
        newErrors.socialServicesHelpCategory = 
          gLang === 'EN' ? 'Please select a primary help category' : 
          gLang === 'SP' ? 'Por favor seleccione una categoría de ayuda principal' : 
          gLang === 'FR' ? 'Veuillez sélectionner une catégorie d\'aide principale' : 
          'يرجى تحديد فئة المساعدة الرئيسية';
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

  // Translations Dictionary matching the high-fidelity style of El Barrio Angels
  const dictionary = {
    EN: {
      welcomeTitle: "El Barrio Angels - Unified Intake",
      welcomeSub: "Combined Legal Aid & Social Services Intake Form",
      welcomeHeader: "Welcome! Since you seek both Legal Aid and Social Services as a first-time visitor, we have merged our questionnaires. All your information remains strictly confidential, and no questions are repeated outside their designated sections.",
      privacyAssure: "Joint sanctuary support: Legal advocacy & social worker case management",
      fullName: "What is your full name? (First - Middle - Last name)",
      currentAddress: "What is your current address? (Enter shelter or temporary address)",
      phone: "What is your current phone number?",
      email: "What is your email address?",
      whatsapp: "If you use Whatsapp or another social platform, write it here.",
      emergency: "Name, relation, & phone/email of emergency contact?",
      preferredLang: "Preferred Language",
      otherLang: "Other languages spoken",
      recImm: "Section II: Legal Aid & Immigration Claim",
      immFrom: "From which country did you immigrate?",
      aNumber: "Do you have an A-Number (Alien registration number)?",
      dateEntry: "What date did you enter this country? (MM/DD/YYYY)",
      appt: "Do you have an upcoming immigration/ICE check-in or court hearing?",
      apptHelp: "If your check-in is at Federal Plaza (26 Federal Plaza), a volunteer can assist you in preparing standard habeas protective documents.",
      hearingPrompt: "Specify date, time, and location (e.g. 26 Federal Plaza, NYC)",
      asylumTitle: "For Asylum Seekers Only",
      asylumDesc: "Under which protected category or categories do you request asylum relief?",
      legalHelp: "Do you need legal assistance? Please summarize the main issue.",
      prevLawyer: "Have you ever had a lawyer in the United States?",
      otherServices: "Are there other services you are seeking?",
      anythingElse: "Is there anything else you would like our staff to know?",
      howHeard: "How did you hear about us?",
      prevSec: "Previous",
      nextSec: "Next",
      submitText: "Submit Unified Files",
      successMsg: "Synchronizing system registries...",
      cancel: "Cancel",
      stepOf: "Section PLACEHOLDER of 4",
      sec1Title: "Identification & Primary Contact",
      fullNamePlaceholder: "e.g. Maria Lucia Garcia",
      addressPlaceholder: "e.g. Plaza Shelter, 12 East 115th St, Harlem",
      shelterTip: "If you reside at a shelter, we advise listing mailbox numbers or receiving centers nearby.",
      dob: "Date of Birth",
      emergencyPlaceholder: "e.g. Alejandro Garcia (Brother) - +1 (212) 555-0199 or name@mail.com",
      originPlaceholder: "e.g. Venezuela, Colombia, Mauritania",
      aNumberTip: "Leave blank if unassigned. We will auto-generate an internal tracking ID.",
      sec3Title: "Section III: Confidential Social Services Intake",
      relationsTitle: "Relationship Status",
      relationsOption: {
        single: "Single",
        married: "Married",
        divorced: "Divorced",
        separated: "Separated",
        other: "Other (Please specify)"
      },
      helpCategoryTitle: "What category of Social Services do you require help with?",
      helpCategories: {
        housing: "Housing & Shelter Assistance",
        domestic_violence: "Domestic Violence / Intimate Partner Support",
        counselling: "Mental Health or Counselling Services",
        id_doc: "Primary Identity Documents",
        healthcare: "Healthcare / Medical Resources",
        food: "Food Security & Local Pantries",
        other: "Other Social Need (Please specify)"
      },
      otherSpecify: "Please specify below",
      yes: "Yes",
      no: "No",
      notSure: "I don't know"
    },
    SP: {
      welcomeTitle: "Ángeles de El Barrio - Registro Unificado",
      welcomeSub: "Formulario Combinado de Ayuda Legal y Servicios Sociales",
      welcomeHeader: "¡Bienvenido! Dado que busca ayuda legal y servicios sociales por primera vez, hemos fusionado nuestros cuestionarios. Toda su información es estrictamente confidencial y las preguntas no se repiten.",
      privacyAssure: "Apoyo conjunto de santuario: defensa legal y gestión de servicios sociales",
      fullName: "¿Cuál es su nombre completo? (Nombre - segundo nombre - apellido)",
      currentAddress: "¿Cuál es su dirección actual? (Escriba dirección de refugio o temporal)",
      phone: "¿Cuál es su número de teléfono actual?",
      email: "¿Cuál es su correo electrónico?",
      whatsapp: "Si usa WhatsApp u otra plataforma, anótela aquí.",
      emergency: "¿Nombre, relación y teléfono/correo de contacto de emergencia?",
      preferredLang: "Idioma de Preferencia",
      otherLang: "Otros idiomas que habla",
      recImm: "Sección II: Ayuda Legal y Reclamación de Inmigración",
      immFrom: "¿De qué país emigró?",
      aNumber: "¿Tiene un número A (Número de registro de extranjero)?",
      dateEntry: "¿En qué fecha ingresó a este país? (MM/DD/AAAA)",
      appt: "¿Tiene una cita de inmigración/ICE o audiencia judicial programada?",
      apptHelp: "Si su control es en Federal Plaza (26 Federal Plaza), un voluntario puede ayudarle a preparar documentos de protección de hábeas.",
      hearingPrompt: "Especifique fecha, hora y lugar (ej. 26 Federal Plaza, NYC)",
      asylumTitle: "Solo para Solicitantes de Asilo",
      asylumDesc: "¿Bajo qué categoría o categorías protegidas planea solicitar asilo?",
      legalHelp: "¿Necesita asistencia legal? Resuma el problema principal.",
      prevLawyer: "¿Alguna vez ha tenido un abogado en los Estados Unidos?",
      otherServices: "¿Hay otros servicios que esté buscando?",
      anythingElse: "¿Hay algo más que le gustaría que supiéramos?",
      howHeard: "¿Cómo se enteró de nosotros?",
      prevSec: "Anterior",
      nextSec: "Siguiente",
      submitText: "Enviar Formularios Unificados",
      successMsg: "Sincronizando registros del sistema...",
      cancel: "Cancelar",
      stepOf: "Sección PLACEHOLDER de 4",
      sec1Title: "Identificación y Contacto Primario",
      fullNamePlaceholder: "ej. María Lucía García",
      addressPlaceholder: "ej. Refugio Plaza, Calle 115 Este, Harlem",
      shelterTip: "Si vive en un refugio, sugerimos anotar el número de buzón o centros de correspondencia del vecindario.",
      dob: "Fecha de Nacimiento",
      emergencyPlaceholder: "ej. Alejandro García (Hermano) - +1 (212) 555-0199 o name@mail.com",
      originPlaceholder: "ej. Venezuela, Colombia, Mauritania",
      aNumberTip: "Deje en blanco si no tiene. Generaremos un ID de seguimiento interno automáticamente.",
      sec3Title: "Sección III: Servicios Sociales Confidenciales",
      relationsTitle: "Estado Civil",
      relationsOption: {
        single: "Soltero/a",
        married: "Casado/a",
        divorced: "Divorciado/a",
        separated: "Separado/a",
        other: "Otro (Especifique)"
      },
      helpCategoryTitle: "¿Con qué categoría de Servicios Sociales necesita ayuda?",
      helpCategories: {
        housing: "Ayuda con Refugio y Vivienda",
        domestic_violence: "Violencia Doméstica / Apoyo a Parejas",
        counselling: "Salud Mental o Servicios de Consejería",
        id_doc: "Documentos de Identidad Primaria",
        healthcare: "Atención Médica / Recursos de Salud",
        food: "Seguridad Alimentaria y Alacenas Locales",
        other: "Otra Necesidad Social (Especifique)"
      },
      otherSpecify: "Especifique a continuación",
      yes: "Sí",
      no: "No",
      notSure: "No sé"
    },
    FR: {
      welcomeTitle: "El Barrio Angels - Dossier Unique",
      welcomeSub: "Formulaire d'Aide Juridique & de Services Sociaux",
      welcomeHeader: "Bienvenue! Puisque vous demandez à la fois une aide juridique et des services sociaux en tant que nouveau visiteur, nous avons fusionné nos formulaires pour éviter les répétitions.",
      privacyAssure: "Accompagnement de sanctuaire : conseil juridique & gestion de cas sociaux",
      fullName: "Quel est votre nom complet? (Prénom - Second - Nom de famille)",
      currentAddress: "Quelle est votre adresse actuelle? (Abri ou adresse temporaire)",
      phone: "Numéro de téléphone actuel",
      email: "Adresse e-mail",
      whatsapp: "Si vous utilisez WhatsApp ou un autre réseau social, écrivez-le ici.",
      emergency: "Nom, relation & téléphone/e-mail du contact d'urgence?",
      preferredLang: "Langue de préférence",
      otherLang: "Autres langues parlées",
      recImm: "Section II : Aide Juridique et Historique d'Immigration",
      immFrom: "De quel pays avez-vous immigré?",
      aNumber: "Avez-vous un numéro d'enregistrement d'étranger (A-Number)?",
      dateEntry: "Date d'entrée dans ce pays (MM/JJ/AAAA)",
      appt: "Avez-vous un rendez-vous planifié avec l'immigration, l'ICE ou un tribunal?",
      apptHelp: "Si votre contrôle a lieu à Federal Plaza (26 Federal Plaza), un bénévole peut vous assister dans la préparation d'un habeas.",
      hearingPrompt: "Préciser la date, l'heure et le lieu (ex: 26 Federal Plaza, NYC)",
      asylumTitle: "Pour les Demandeurs d'Asile Uniquement",
      asylumDesc: "Dans quelle(s) catégorie(s) protégée(s) demandez-vous l'asile?",
      legalHelp: "Avez-vous besoin d'assistance juridique? Veuillez résumer le problème.",
      prevLawyer: "Avez-vous déjà eu un avocat aux États-Unis?",
      otherServices: "Y a-t-il d'autres services que vous recherchez?",
      anythingElse: "Y a-t-il autre chose que vous aimeriez que nous sachions?",
      howHeard: "Comment avez-vous entendu parler de nous?",
      prevSec: "Précédent",
      nextSec: "Suivant",
      submitText: "Soumettre les Formulaires Fusionnés",
      successMsg: "Synchronisation des bases de données...",
      cancel: "Annuler",
      stepOf: "Section PLACEHOLDER sur 4",
      sec1Title: "Identification & Contact Principal",
      fullNamePlaceholder: "ex: Maria Lucia Garcia",
      addressPlaceholder: "ex: Abri Plaza, 12 East 115th St, Harlem",
      shelterTip: "Si vous vivez dans un refuge, nous conseillons d'indiquer les boîtes aux lettres locales.",
      dob: "Date de Naissance",
      emergencyPlaceholder: "ex: Alejandro Garcia (Frère) - +1 (212) 555-0199 ou name@mail.com",
      originPlaceholder: "ex: Venezuela, Colombie, Mauritanie",
      aNumberTip: "Laisser vide si non assigné. Nous générerons un code de suivi interne.",
      sec3Title: "Section III : Services Sociaux Confidentiels",
      relationsTitle: "Statut Relationnel",
      relationsOption: {
        single: "Célibataire",
        married: "Marié(e)",
        divorced: "Divorcé(e)",
        separated: "Séparé(e)",
        other: "Autre (Veuillez préciser)"
      },
      helpCategoryTitle: "De quelle catégorie de services sociaux avez-vous besoin?",
      helpCategories: {
        housing: "Aide au logement et hébergement d'urgence",
        domestic_violence: "Soutien aux victimes de violence domestique",
        counselling: "Santé mentale ou services de conseil",
        id_doc: "Pièces d'identité principales / Passeports",
        healthcare: "Accès aux soins médicaux et santé",
        food: "Aide alimentaire & banques alimentaires",
        other: "Autre besoin social (Veuillez préciser)"
      },
      otherSpecify: "Préciser ci-dessous",
      yes: "Oui",
      no: "Non",
      notSure: "Je ne sais pas"
    },
    AR: {
      welcomeTitle: "ملائكة إل باريو - نموذج موحد",
      welcomeSub: "الاستمارة الموحدة للمساعدات القانونية والخدمات الاجتماعية",
      welcomeHeader: "مرحباً! نظراً لطلبكم المساعدة القانونية والخدمات الاجتماعية كزائر لأول مرة، قمنا بدمج الاستمارات لمنع التكرار وللحفاظ على السرية الكاملة.",
      privacyAssure: "دعم موحد وملاذ آمن: المدافعة القانونية والخدمات الاجتماعية للمهاجرين",
      fullName: "ما هو اسمك الكامل؟ (الاسم الأول - الأوسط - العائلة)",
      currentAddress: "ما هو عنوانك الحالي؟ (أدخل عنوان الملجأ أو السكن المؤقت)",
      phone: "ما هو رقم هاتفك الحالي؟",
      email: "ما هو بريدك الإلكتروني؟",
      whatsapp: "إذا كنت تستخدم واتساب أو منصات اجتماعية، يرجى تدوين المعرّف هنا.",
      emergency: "الاسم والصلة وهاتف/بريد جهة الاتصال في حالات الطوارئ؟",
      preferredLang: "اللغة المفضلة للتواصل",
      otherLang: "اللغات الأخرى التي تتحدثها",
      recImm: "القسم الثاني: المساعدات القانونية وخلفية الهجرة",
      immFrom: "من أي بلد هاجرت؟",
      aNumber: "هل لديك رقم تسجيل أجنبي (A-Number)؟",
      dateEntry: "تاريخ دخولك هذا البلد (الشهر/اليوم/السنة)",
      appt: "هل لديك موعد استماع للهجرة أو ICE أو جلسة قضائية قريبة؟",
      apptHelp: "إذا كان تسجيل وصولك في فيدرال بلازا (26 Federal Plaza)، فيمكن لمتطوعينا مساعدتك في إعداد أوراق لحمايتك.",
      hearingPrompt: "حدد التاريخ والوقت والموقع (مثال: فيدرال بلازا، نيويورك)",
      asylumTitle: "لطالبي اللجوء فقط",
      asylumDesc: "تحت أي فئة أو فئات محمية تنوي تقديم طلب اللجوء والإغاثة؟",
      legalHelp: "هل تحتاج مساعدة قانونية؟ يرجى تلخيص المشكلة الرئيسية.",
      prevLawyer: "هل سبق لك الاستعانة بمحامٍ في الولايات المتحدة؟",
      otherServices: "هل هناك خدمات أخرى تبحث عنها؟",
      anythingElse: "هل هناك أي شيء آخر تود من طاقمنا معرفته؟",
      howHeard: "كيف سمعت عنا؟",
      prevSec: "السابق",
      nextSec: "التالي",
      submitText: "تقديم الملفات الموحدة",
      successMsg: "جاري مزامنة السجلات الأمنية...",
      cancel: "إلغاء",
      stepOf: "القسم PLACEHOLDER من أصل 4",
      sec1Title: "الهوية والاتصال الأساسي",
      fullNamePlaceholder: "مثال: ماريا لوسيا غارسيا",
      addressPlaceholder: "مثال: ملجأ بلازا، شارع 115 شرق، هارلم",
      shelterTip: "إذا كنت تقيم في ملجأ، فنوصي بكتابة تفاصيل المربعات البريدية القريبة.",
      dob: "تاريخ الميلاد",
      emergencyPlaceholder: "مثال: أليخاندرو غارسيا (أخ) - +1 (212) 555-0199 أو بريده الإلكتروني",
      originPlaceholder: "مثال: فنزويلا، كولومبيا، موريتانيا",
      aNumberTip: "اتركه فارغاً إذا لم يخصص لك بعد. سنقوم بإنشاء رمز داخلي تلقائي للتتبع.",
      sec3Title: "القسم الثالث: الخدمات الاجتماعية السرية",
      relationsTitle: "الحالة الاجتماعية",
      relationsOption: {
        single: "أعزب/عزباء",
        married: "متزوج/ة",
        divorced: "مطلق/ة",
        separated: "منفصل/ة",
        other: "أخرى (يرجى التحديد)"
      },
      helpCategoryTitle: "ما هي فئة الخدمات الاجتماعية التي تطلبها على وجه الخصوص؟",
      helpCategories: {
        housing: "المساعدة في السكن والملجأ",
        domestic_violence: "العنف الأسري / دعم الشركاء المقربين",
        counselling: "الصحة النفسية أو خدمات الاستشارة",
        id_doc: "الوثائق الثبوتية الأساسية / جواز السفر",
        healthcare: "الرعاية الصحية وموارد العلاج",
        food: "الأمن الغذائي والوجبات المخصصة",
        other: "مساعدة اجتماعية أخرى (يرجى التحديد)"
      },
      otherSpecify: "يرجى تحديد ذلك أدناه",
      yes: "نعم",
      no: "لا",
      notSure: "لا أعلم"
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
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 md:p-12 overflow-y-auto ${isGuest ? 'bg-[#f4f3ef]' : 'bg-slate-900/60 backdrop-blur-sm'}`}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.98, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 15 }}
        className="bg-white w-full max-w-5xl h-full max-h-[92vh] overflow-hidden flex flex-col border-2 border-indigo-950 shadow-2xl relative font-mono text-slate-900"
        dir={gLang === 'AR' ? 'rtl' : 'ltr'}
      >
        {/* Header Ribbon */}
        <div className="border-b-2 border-indigo-950 px-6 py-4 flex items-center justify-between bg-indigo-50/50">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-indigo-900 flex items-center justify-center text-white">
              <Heart size={22} className="fill-current text-white animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-serif italic font-bold leading-tight flex items-center gap-2 text-indigo-950">
                <span>{trans.welcomeTitle}</span>
                <span className="text-xs uppercase tracking-widest font-mono bg-indigo-600/10 text-indigo-900 border border-indigo-300 px-1.5 py-0.5 rounded font-bold">
                  {isGuest ? 'Kiosk Combined Form' : 'Staff Admin Intake'}
                </span>
              </h2>
              <p className="text-xs opacity-75 font-mono text-slate-600">{trans.welcomeSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Language switch */}
            <div className="flex border border-indigo-900 overflow-hidden rounded bg-white text-xs font-bold shrink-0">
              {(['EN', 'SP', 'FR', 'AR'] as const).map((lang) => (
                <button 
                  type="button" 
                  key={lang}
                  onClick={() => setGLang(lang)} 
                  className={`px-3 py-1.5 flex items-center gap-1 border-r border-indigo-900 last:border-0 ${gLang === lang ? 'bg-indigo-900 text-white' : 'hover:bg-indigo-50 text-indigo-900'}`}
                >
                  <Globe size={10} /> {lang === 'EN' ? 'EN' : lang === 'SP' ? 'ES' : lang === 'FR' ? 'FR' : 'AR'}
                </button>
              ))}
            </div>

            <button onClick={onClose} className="p-2 hover:bg-indigo-50 rounded-full transition-all text-indigo-950">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Info Box */}
        {currentStep === 1 && (
          <div className="p-5 bg-amber-50 text-amber-950 border-b border-indigo-950/20 flex items-start gap-3.5 text-xs md:text-xs leading-relaxed">
            <Shield size={18} className="text-indigo-800 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-indigo-950 mb-0.5">📜 NEIGHBOR COVENANT & SANCTUARY SAFE-PASSAGE</p>
              <p>{trans.welcomeHeader}</p>
              <p className="text-xs mt-1 text-slate-600 italic flex items-center gap-1.5 font-sans font-bold">
                <Sparkles size={11} className="text-amber-500" />
                {trans.privacyAssure}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-slate-50/10">
          
          {/* Step indicators */}
          <div className="flex items-center gap-2 pb-4 border-b border-slate-200">
            {[1, 2, 3, 4].map((num) => (
              <div key={num} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${currentStep === num ? 'bg-indigo-900 text-white border-indigo-900' : currentStep > num ? 'bg-indigo-100 text-indigo-900 border-indigo-300' : 'border-slate-300 text-slate-400 opacity-60'}`}>
                  {currentStep > num ? <Check size={12} strokeWidth={3} /> : num}
                </div>
                {num < 4 && <div className={`w-10 h-[2px] ${currentStep > num ? 'bg-indigo-850' : 'bg-slate-200'}`} />}
              </div>
            ))}
            <span className="ml-auto text-xs uppercase font-bold tracking-wider text-slate-500 font-sans">
              {trans.stepOf.replace("PLACEHOLDER", currentStep.toString())}
            </span>
          </div>

          {/* STEP 1: Identification & Contact (Shared) */}
          {currentStep === 1 && (
            <div className="space-y-6 anim-fade-in">
              <h3 className="text-xs uppercase tracking-wider font-extrabold text-indigo-950 border-b border-slate-200 pb-2 flex items-center gap-1.5">
                <span className="text-indigo-600">01.</span>
                <span>{trans.sec1Title}</span>
              </h3>
              
              <div>
                <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">
                  {trans.fullName} <span className="text-red-500 font-bold">*</span>
                </label>
                <input 
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className={`w-full bg-white border ${errors.fullName ? 'border-red-500' : 'border-indigo-950/30'} px-4 py-2.5 text-sm font-mono focus:border-indigo-950 outline-none`}
                  placeholder={trans.fullNamePlaceholder}
                />
                {errors.fullName && <p role="alert" className="text-red-500 text-xs mt-1 font-mono italic">{errors.fullName}</p>}
              </div>

              <div>
                <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700 font-mono">
                  {trans.currentAddress} <span className="text-red-500 font-bold">*</span>
                </label>
                <input 
                  type="text"
                  required
                  value={formData.currentAddress}
                  onChange={(e) => setFormData({...formData, currentAddress: e.target.value})}
                  className={`w-full bg-white border ${errors.currentAddress ? 'border-red-500' : 'border-indigo-950/30'} px-4 py-2.5 text-sm font-mono focus:border-indigo-950 outline-none`}
                  placeholder={trans.addressPlaceholder}
                />
                {errors.currentAddress && <p role="alert" className="text-red-500 text-xs mt-1 font-mono italic">{errors.currentAddress}</p>}
                <p className="text-xs opacity-60 italic mt-1 font-mono block">
                  * {trans.shelterTip}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">{trans.dob} <span className="text-red-500 font-bold">*</span></label>
                  <input 
                    type="date"
                    required
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
                    className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">{trans.phone}</label>
                  <input 
                    type="tel" 
                    value={formData.phone} 
                    onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                    placeholder="+1 (917) 000-0000"
                    className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">{trans.email}</label>
                  <input 
                    type="email" 
                    value={formData.email} 
                    onChange={(e) => setFormData({...formData, email: e.target.value})} 
                    placeholder="name@example.com"
                    className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950" 
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">{trans.whatsapp}</label>
                  <input 
                    type="text" 
                    value={formData.whatsapp} 
                    onChange={(e) => setFormData({...formData, whatsapp: e.target.value})} 
                    placeholder="+58 412 123 4567"
                    className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">{trans.emergency}</label>
                <textarea 
                  rows={2}
                  value={formData.emergencyContact} 
                  onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})} 
                  placeholder={trans.emergencyPlaceholder}
                  className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950" 
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">{trans.preferredLang}</label>
                  <select 
                    value={formData.preferredLanguage}
                    onChange={(e) => setFormData({...formData, preferredLanguage: e.target.value})}
                    className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950 cursor-pointer"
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
                        className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950"
                      />
                    </div>
                  )}
                </div>
                <div className="relative">
                  <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">{trans.otherLang}</label>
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
                    className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950" 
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
                          className={`text-xs font-bold uppercase py-0.5 px-2 rounded border focus:outline-none transition-all ${included ? 'bg-indigo-900 text-white border-indigo-900' : 'bg-transparent border-slate-350 hover:bg-slate-200 text-slate-650'}`}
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

          {/* STEP 2: Legal Claim & Case Details (Immigration Specific) */}
          {currentStep === 2 && (
            <div className="space-y-6 anim-fade-in">
              <h3 className="text-xs uppercase tracking-wider font-extrabold text-indigo-950 border-b border-slate-200 pb-2 flex items-center gap-1.5">
                <span className="text-indigo-650">02.</span>
                <span>{trans.recImm}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">
                    {trans.immFrom} <span className="text-red-500 font-bold">*</span>
                  </label>
                  <div className="relative">
                    <input 
                      type="text"
                      required
                      role="combobox"
                      aria-autocomplete="list"
                      aria-controls="country-list"
                      aria-expanded={showCountrySuggestions && countrySuggestions.length > 0}
                      aria-label="Country you immigrated from"
                      value={formData.countryOfOrigin}
                      onChange={(e) => {
                        setFormData({...formData, countryOfOrigin: e.target.value});
                        setShowCountrySuggestions(true);
                      }}
                      onFocus={() => setShowCountrySuggestions(true)}
                      onBlur={() => setTimeout(() => setShowCountrySuggestions(false), 200)}
                      className={`w-full bg-white border ${errors.countryOfOrigin ? 'border-red-500' : 'border-indigo-950/30'} px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950`}
                      placeholder={trans.originPlaceholder}
                    />
                    {showCountrySuggestions && countrySuggestions.length > 0 && (
                      <div id="country-list" role="listbox" aria-label="Country suggestions" className="absolute left-0 right-0 z-50 mt-1 max-h-40 overflow-y-auto bg-white border border-slate-300 shadow-lg rounded-md divide-y divide-slate-100">
                        {filteredCountries.map((country) => (
                          <button
                            key={country}
                            type="button"
                            onClick={() => {
                              setFormData({...formData, countryOfOrigin: country});
                              setShowCountrySuggestions(false);
                            }}
                            role="option"
                            aria-selected={formData.countryOfOrigin === country}
                            className="w-full text-left px-3.5 py-2 text-xs font-mono text-slate-800 hover:bg-slate-100 transition-colors block cursor-pointer"
                          >
                            {country}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.countryOfOrigin && <p role="alert" className="text-red-500 text-sm mt-1 font-mono">{errors.countryOfOrigin}</p>}
                </div>
                <div>
                  <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">
                    {trans.dateEntry}
                  </label>
                  <input 
                    type="text"
                    value={formData.dateOfEntry}
                    onChange={(e) => setFormData({...formData, dateOfEntry: e.target.value})}
                    placeholder="YYYY-MM-DD or MM/DD/YYYY"
                    className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">
                  {trans.aNumber}
                </label>
                <input 
                  type="text"
                  value={formData.aNumber}
                  onChange={(e) => setFormData({...formData, aNumber: e.target.value})}
                  className="w-full bg-indigo-50/35 border border-indigo-950/30 px-4 py-2.5 text-sm font-mono outline-none focus:border-indigo-950 uppercase font-extrabold"
                  placeholder="e.g. A-123-456-789"
                />
                <p className="text-xs opacity-60 italic mt-1 font-mono">
                  {trans.aNumberTip}
                </p>
              </div>

              <div>
                <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">
                  {trans.appt}
                </label>
                <input 
                  type="text"
                  value={formData.hasAppointment}
                  onChange={(e) => setFormData({...formData, hasAppointment: e.target.value})}
                  className="w-full bg-white border border-indigo-950/30 px-4 py-2.5 text-sm font-mono outline-none focus:border-indigo-950"
                  placeholder={trans.hearingPrompt}
                />
                
                {formData.hasAppointment.toLowerCase().includes("federal plaza") && (
                  <div className="mt-3 p-3 bg-red-100 border-2 border-red-900 text-red-950 text-xs flex items-start gap-2.5 rounded shadow">
                    <AlertCircle size={18} className="text-red-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-red-900 underline uppercase text-[10.5px]">🚨 COUNSEL HAZARD FOR 26 FEDERAL PLAZA CODES 🚨</p>
                      <p className="mt-1">{trans.apptHelp}</p>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">
                  {trans.legalHelp} <span className="text-red-500 font-bold">*</span>
                </label>
                <textarea 
                  required
                  rows={3}
                  value={formData.needLegalAssistance}
                  onChange={(e) => setFormData({...formData, needLegalAssistance: e.target.value})}
                  className={`w-full bg-white border ${errors.needLegalAssistance ? 'border-red-500' : 'border-indigo-950/30'} p-3 text-sm font-mono focus:border-indigo-950 outline-none`}
                  placeholder="Provide brief outline here..."
                />
                {errors.needLegalAssistance && <p role="alert" className="text-red-500 text-xs mt-1 font-mono italic">{errors.needLegalAssistance}</p>}
              </div>

              <div>
                <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">{trans.prevLawyer}</label>
                <div className="flex gap-4">
                  {["Yes", "No", "Don't Know"].map((ans) => (
                    <label key={ans} className="flex items-center gap-2 text-xs font-bold uppercase cursor-pointer">
                      <input 
                        type="radio" 
                        name="hadUSLawyerRadio" 
                        value={ans} 
                        checked={formData.hadUSLawyer === ans} 
                        onChange={(e) => setFormData({...formData, hadUSLawyer: e.target.value})}
                        className="accent-indigo-900 h-4 w-4"
                      />
                      <span>{gLang === 'EN' ? ans : ans === 'Yes' ? 'Sí' : ans === 'No' ? 'No' : 'No Sé'}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Asylum Categories Checkboxes */}
              <div className="p-4 bg-indigo-50/50 border border-indigo-950/15 rounded">
                <span className="block text-[10.5px] uppercase font-extrabold mb-2 flex items-center gap-1.5 text-indigo-950">
                  <Sparkles size={12} className="text-indigo-800" />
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
                        className={`flex items-center gap-3 p-3 border rounded transition-all cursor-pointer ${isChecked ? 'bg-indigo-900 border-indigo-900 text-white' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-900'}`}
                      >
                        <div className={`w-4.5 h-4.5 border flex items-center justify-center rounded-sm ${isChecked ? 'border-white' : 'border-indigo-950'}`}>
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

          {/* STEP 3: Confidential Social Services Intake (Social Specific - Distinct from Legal!) */}
          {currentStep === 3 && (
            <div className="space-y-6 anim-fade-in">
              <h3 className="text-xs uppercase tracking-wider font-extrabold text-indigo-950 border-b border-slate-200 pb-2 flex items-center gap-1.5">
                <span className="text-indigo-650">03.</span>
                <span>{trans.sec3Title}</span>
              </h3>

              {/* Relationship Status Selection */}
              <div>
                <label className="block text-xs uppercase font-extrabold mb-2.5 text-slate-700">
                  {trans.relationsTitle}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {(Object.keys(trans.relationsOption) as Array<keyof typeof trans.relationsOption>).map((optKey) => {
                    const isSelected = formData.relationshipStatus === optKey;
                    return (
                      <div 
                        key={optKey}
                        onClick={() => setFormData({...formData, relationshipStatus: optKey})}
                        className={`border p-3 text-center rounded transition-all cursor-pointer flex flex-col items-center justify-center font-bold text-xs uppercase ${isSelected ? 'bg-indigo-900 text-white border-indigo-900 shadow' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'}`}
                      >
                        <span>{trans.relationsOption[optKey]}</span>
                      </div>
                    );
                  })}
                </div>

                {formData.relationshipStatus === 'other' && (
                  <div className="mt-3">
                    <label className="block text-xs uppercase opacity-75 font-bold mb-1">{trans.otherSpecify}:</label>
                    <input 
                      type="text"
                      value={formData.otherRelationshipStatus}
                      onChange={(e) => setFormData({...formData, otherRelationshipStatus: e.target.value})}
                      className="w-full bg-white border border-indigo-950/30 px-3 py-1.5 text-xs outline-none"
                      placeholder="e.g. Co-housing / Common-law partnership"
                    />
                  </div>
                )}
              </div>

              {/* Help Category Checklist */}
              <div>
                <label className="block text-xs uppercase font-extrabold mb-2.5 text-slate-700">
                  {trans.helpCategoryTitle} <span className="text-red-500 font-bold">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {(Object.keys(trans.helpCategories) as Array<keyof typeof trans.helpCategories>).map((catKey) => {
                    const isSelected = formData.socialServicesHelpCategory === catKey;
                    return (
                      <div 
                        key={catKey}
                        onClick={() => setFormData({...formData, socialServicesHelpCategory: catKey})}
                        className={`flex items-start gap-3 p-3 border-2 rounded transition-all cursor-pointer ${isSelected ? 'bg-teal-55/65 border-teal-700 text-slate-900 shadow-sm' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'}`}
                      >
                        <div className={`w-4.5 h-4.5 border-2 mt-0.5 flex-shrink-0 flex items-center justify-center rounded-full ${isSelected ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-400'}`}>
                          {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <div>
                          <span className="text-xs font-extrabold uppercase block leading-tight">{trans.helpCategories[catKey]}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {formData.socialServicesHelpCategory === 'other' && (
                  <div className="mt-3">
                    <label className="block text-xs uppercase opacity-75 font-bold mb-1">{trans.otherSpecify}:</label>
                    <input 
                      type="text"
                      value={formData.otherSocialServicesHelp}
                      onChange={(e) => setFormData({...formData, otherSocialServicesHelp: e.target.value})}
                      className="w-full bg-white border border-indigo-950/30 px-3 py-1.5 text-xs outline-none"
                      placeholder="e.g. Assistance preparing children school registers"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Referrals, Notes & Admin Notes */}
          {currentStep === 4 && (
            <div className="space-y-6 anim-fade-in">
              <h3 className="text-xs uppercase tracking-wider font-extrabold text-indigo-950 border-b border-slate-200 pb-2 flex items-center gap-1.5">
                <span className="text-indigo-650">04.</span>
                <span>{gLang === 'EN' ? "Section IV: Referral & Notes" : "Sección IV: Segbimiento y Notas"}</span>
              </h3>

              <div>
                <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">
                  {trans.howHeard}
                </label>
                <input 
                  type="text"
                  value={formData.howHeard}
                  onChange={(e) => setFormData({...formData, howHeard: e.target.value})}
                  className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950"
                  placeholder="e.g. Sanctuary Church, Website, Shelter Director, Friend"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-bold mb-1.5 text-slate-705">
                  {isGuest ? "Name of volunteer assisting you (if known)" : "Name of volunteer assisting neighbor"}
                </label>
                <input 
                  type="text"
                  value={formData.volunteerAssisting || ''}
                  onChange={(e) => setFormData({...formData, volunteerAssisting: e.target.value})}
                  className="w-full bg-white border border-indigo-950/30 px-4 py-2 text-sm font-mono outline-none focus:border-indigo-950"
                  placeholder={isGuest ? "Leave blank if wrapping up on your own" : "Write staff or volunteer member name"}
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">
                  {trans.otherServices}
                </label>
                <textarea 
                  rows={2}
                  value={formData.otherServices}
                  onChange={(e) => setFormData({...formData, otherServices: e.target.value})}
                  className="w-full bg-white border border-indigo-950/30 px-4 py-2.5 text-sm font-mono outline-none focus:border-indigo-950"
                  placeholder="Are there other requests not matching the checkboxes above? e.g. computer lookup / clothes references..."
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-extrabold mb-1.5 text-slate-700">
                  {trans.anythingElse}
                </label>
                <textarea 
                  rows={3}
                  value={formData.additionalNotes}
                  onChange={(e) => setFormData({...formData, additionalNotes: e.target.value})}
                  className="w-full bg-white border border-indigo-950/30 px-4 py-2.5 text-sm font-mono outline-none focus:border-indigo-950"
                  placeholder="Family notes or special asylum background briefs..."
                />
              </div>

              {!isGuest && (
                <div className="p-4 bg-slate-100 border border-slate-350 rounded space-y-3">
                  <span className="block text-xs uppercase font-extrabold text-indigo-950">Only for volunteers to fill</span>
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
                            className={`flex-1 py-1.5 px-3 border text-xs font-bold uppercase transition-all rounded ${formData.priority === p.value ? 'bg-indigo-900 text-white border-indigo-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="text-xs min-h-[46px] flex items-center bg-white border border-slate-200 rounded p-2 text-slate-705 font-mono">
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
            <div className="p-4 border-2 border-red-700 bg-red-100 text-red-950 flex items-center gap-3 rounded shadow-sm">
              <AlertCircle size={18} className="text-red-700" />
              <span className="text-xs font-mono font-bold">{errors.submit}</span>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="border-t-2 border-indigo-950 p-6 flex justify-between bg-indigo-50/20">
          <button 
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-extrabold uppercase tracking-wider hover:bg-slate-100 border border-slate-300 rounded font-mono"
          >
            {trans.cancel}
          </button>

          <div className="flex gap-4">
            {currentStep > 1 && (
              <button 
                type="button" 
                onClick={handlePrev}
                className="px-5 py-2 border border-indigo-950 text-xs font-extrabold uppercase tracking-wider hover:bg-slate-100 rounded font-mono"
              >
                {trans.prevSec}
              </button>
            )}

            {currentStep < 4 ? (
              <button 
                type="button" 
                onClick={handleNext}
                className="px-6 py-2 bg-indigo-900 text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 hover:opacity-90 rounded font-mono shadow-md"
              >
                <span>{trans.nextSec}</span>
                <ArrowRight size={13} />
              </button>
            ) : (
              <button 
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-8 py-2 bg-indigo-950 text-white text-xs font-extrabold uppercase tracking-widest flex items-center gap-2 hover:opacity-90 disabled:opacity-50 font-mono shadow-lg rounded"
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

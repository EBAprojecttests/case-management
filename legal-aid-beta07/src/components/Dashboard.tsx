import React, { useState, useEffect } from 'react';
import { 
  X,
  Users, 
  Globe,
  Info, 
  FileText, 
  Search, 
  Plus, 
  FolderOpen, 
  ShieldCheck, 
  Settings as SettingsIcon,
  Scale,
  Clock,
  AlertCircle,
  FolderSync,
  HelpCircle,
  Key,
  ChevronLeft,
  ChevronRight,
  Database,
  RefreshCw,
  UserCheck,
  Heart,
  Settings,
  Tv,
  Type,
  Eye,
  Sliders,
  Send,
  Bell,
  CheckCircle,
  Moon,
  Sun,
  Layout,
  Maximize2,
  Unlock,
  Check,
  Activity,
  Undo,
  Redo,
  ArrowRight,
  X,
  Menu,
  ChevronDown,
  SlidersHorizontal,
  Lock,
  LayoutTemplate,
  Accessibility,
  FileSignature
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { IntakeForm } from './IntakeForm';
import { MergedIntakeForm } from './MergedIntakeForm';
import { NeighborList } from './NeighborList';
import { NeighborDetails } from './NeighborDetails';
import { AuditLog } from './AuditLog';
import { BookmarksTab } from './BookmarksTab';
import { FolderIndexTab } from './FolderIndexTab';
import { IntegrationsPanel } from './IntegrationsPanel';
import { CollaborationHub } from './CollaborationHub';
import { SocialServicesPanel } from './SocialServicesPanel';
import { GrantReportPanel } from './GrantReportPanel';
import { AttendanceTracker } from './AttendanceTracker';
import { UpdateManager } from './UpdateManager';
import { KioskCardManager } from './KioskCardManager';
import { useToast, ConfirmDialog } from './Toast';

const queueDictionary = {
  EN: {
    title: "Lobby Arrivals Self Check-In Queue",
    desc: "Welcome! To be placed in the lobby waitline to speak with a staff advocate, please complete this simple secure sign-in below. Staff will receive your notification and assign you to an available volunteer.",
    nameLabel: "Full Name",
    namePlaceholder: "Write your first and last name",
    phoneLabel: "Cell Phone Number",
    phonePlaceholder: "(e.g. 555-0199)",
    aLabel: "A-Number (Alien Registration Number - If Any)",
    aPlaceholder: "e.g. A999-999-999",
    emailLabel: "Email Address (Optional)",
    emailPlaceholder: "yourname@example.com",
    serviceLabel: "Primary Service Category",
    serviceChoose: "-- select category of interest --",
    submitBtn: "⭐ Check-In to Wait Line",
    anotherCheckIn: "✓ Success! Check-in another person (" + new Date().toLocaleTimeString() + ")",
    firstTimeQuestion: "Are you visiting El Barrio Angels for the very first time today?",
    firstTimeYes: "Yes, this is my first time! (Take me to registration)",
    firstTimeNo: "No, I have been here before! (Quick check-in)",
    firstTimeHeading: "Waitlist Quick Check-In",
    nameLabelEnglish: "Full Name (typed in English as it appears on government-issued ID)",
    nameHoverTooltip: "This name will be used in all official legal files, English classes, and social care records created by our center.",
    reviewTitle: "Review Your Check-In Details",
    reviewSub: "Please verify that all entries are correct before finalizing your submission.",
    editBtn: "✏ Edit Details",
    confirmSubmitBtn: "✔ Confirm & Submit Check-In"
  },
  SP: {
    title: "Línea de Espera y Registro de Llegadas",
    desc: "¡Bienvenido! Para ingresar en la línea de espera de la oficina y hablar con un asesor, complete este breve y seguro formulario a continuación. El personal recibirá su aviso y le asignará un voluntario.",
    nameLabel: "Nombre Completo",
    namePlaceholder: "Escriba su primer nombre y apellido",
    phoneLabel: "Número de Teléfono Celular",
    phonePlaceholder: "(ej. 555-0199)",
    aLabel: "Número de Registro de Extranjero (Número-A - Si tiene)",
    aPlaceholder: "ej. A999-999-999",
    emailLabel: "Correo Electrónico (Opcional)",
    emailPlaceholder: "sunombre@ejemplo.com",
    serviceLabel: "Categoría de Servicio Principal",
    serviceChoose: "-- seleccione categoría de interés --",
    submitBtn: "⭐ Registrarse en la Fila",
    anotherCheckIn: "✓ ¡Éxito! Registrar a otra persona (" + new Date().toLocaleTimeString() + ")",
    firstTimeQuestion: "¿Es la primera vez que visita Ángeles de El Barrio hoy?",
    firstTimeYes: "Sí, ¡es mi primera vez! (Llevarme al registro)",
    firstTimeNo: "No, ¡ya he venido antes! (Registro de entrada rápido)",
    firstTimeHeading: "Registro rápido de línea de espera",
    nameLabelEnglish: "Nombre completo (escríbalo en inglés tal como aparece en su identificación oficial)",
    nameHoverTooltip: "Este nombre se utilizará en todos los documentos legales, clases de inglés y registros de asistencia social de nuestro centro.",
    reviewTitle: "Revise los detalles de su registro",
    reviewSub: "Por favor verifique que todos los datos sean correctos antes de finalizar el envío.",
    editBtn: "✏ Editar detalles",
    confirmSubmitBtn: "✔ Confirmar y Enviar Registro"
  },
  FR: {
    title: "File d'Attente et Enregistrement du Lobby",
    desc: "Bienvenue! Pour être placé sur la file d'attente pour parler à un conseiller, veuillez remplir ce formulaire sécurisé ci-dessous. Les membres de notre équipe recevront votre notification et vous affecteront un bénévole disponible.",
    nameLabel: "Nom Complet",
    namePlaceholder: "Écrivez votre prénom et nom de famille",
    phoneLabel: "Numéro de Téléphone Portable",
    phonePlaceholder: "(ex. 555-0199)",
    aLabel: "Numéro d'Étranger (Numéro-A - Le cas échéant)",
    aPlaceholder: "ex. A999-999-999",
    emailLabel: "Adresse E-mail (Optionnel)",
    emailPlaceholder: "nom@exemple.com",
    serviceLabel: "Catégorie de Service Principal",
    serviceChoose: "-- choisissez une option --",
    submitBtn: "⭐ S'enregistrer sur la File d'Attente",
    anotherCheckIn: "✓ Succès! Enregistrer une autre personne (" + new Date().toLocaleTimeString() + ")",
    firstTimeQuestion: "Est-ce votre toute première visite à El Barrio Angels aujourd'hui ?",
    firstTimeYes: "Oui, c'est ma première fois ! (M'enregistrer)",
    firstTimeNo: "Non, je suis déjà venu ! (Check-in rapide)",
    firstTimeHeading: "Enregistrement rapide sur la file d'attente",
    nameLabelEnglish: "Nom complet (écrit en anglais tel qu'il apparaît sur une pièce d'identité officielle)",
    nameHoverTooltip: "Ce sera le nom utilisé pour tous les dossiers d'aide juridique, cours d'anglais et services sociaux que notre centre gérera pour vous.",
    reviewTitle: "Vérifiez vos informations d'enregistrement",
    reviewSub: "Veuillez vérifier que toutes les informations sont correctes avant de confirmer.",
    editBtn: "✏ Modifier les informations",
    confirmSubmitBtn: "✔ Confirmer et s'enregistrer"
  },
  AR: {
    title: "طابور تسجيل الدخول الذاتي للوافدين",
    desc: "مرحباً بك! ليتم وضعك في قائمة الانتظار للتحدث مع أحد المستشارين، يرجى إكمال تسجيل الدخول الآمن البسيط أدناه. سيتلقى موظفونا إخطارك ويقومون بتعيينك لمتطوع متاح.",
    nameLabel: "الاسم الكامل",
    namePlaceholder: "اكتب الاسم الأول واسم العائلة",
    phoneLabel: "رقم الهاتف المحمول",
    phonePlaceholder: "(مثال: 555-0199)",
    aLabel: "رقم التسجيل الأجنبي (رقم-A - إن وجد)",
    aPlaceholder: "مثال: A999-999-999",
    emailLabel: "عنوان البريد الإلكتروني (اختياري)",
    emailPlaceholder: "name@example.com",
    serviceLabel: "فئة الخدمة الأساسية Requested",
    serviceChoose: "-- اختر الخدمة المطلوبة --",
    submitBtn: "⭐ تسجيل دخول إلى خط الانتظار",
    anotherCheckIn: "✓ نجاح! تحقق من دخول شخص آخر (" + new Date().toLocaleTimeString() + ")",
    firstTimeQuestion: "هل هذه هي المرة الأولى التي تزور فيها El Barrio Angels اليوم؟",
    firstTimeYes: "نعم، هذه هي زيارتي الأولى! (خذني لتسجيل الاستمارة)",
    firstTimeNo: "لا، لقد زرت المركز من قبل! (سجل دخول سريع)",
    firstTimeHeading: "تسجيل دخول سريع لخط الانتظار",
    nameLabelEnglish: "الاسم الكامل (اكتبه باللغة الإنجليزية كما يظهر في الهوية الصادرة عن الحكومة)",
    nameHoverTooltip: "سيكون هذا هو الاسم المستخدم في جميع الملفات القانونية، وحصص اللغة الإنجليزية، وسجلات المساعدات الاجتماعية التي يقدمها مركزنا لك.",
    reviewTitle: "راجع تفاصيل تسجيل الدخول الخاصة بك",
    reviewSub: "يرجى التحقق من صحة جميع المدخلات قبل إنهاء إرسالك الموثق.",
    editBtn: "✏ تعديل التفاصيل",
    confirmSubmitBtn: "✔ تأكيد وإرسال تسجيل الدخول"
  },
};

const serviceSelectionTranslations: Record<string, any> = {
  HT: {
    heading: "Kijan nou ka ede ou jodi a?",
    subheading: "Tanpri chwazi youn oswa plis sèvis ki enterese ou. Ou ka fè plizyè chwa.",
    legal: "Èd Legal ak Defans Lojman",
    social: "Sèvis Sosyal ak Kòdinasyon Swen",
    housing: "Defans Lojman ak Soutyen",
    english: "Kou Angle ak Aprantisaj Lang",
    other: "Lòt Swen / Sipò Adisyonèl",
    continueBtn: "Kontinye →",
    pleaseSelect: "Tanpri chwazi omwen yon sèvis pou kontinye."
  },
  EN: {
    heading: "How can we assist you today?",
    subheading: "Please choose one or more services you are interested in. You can make multiple selections.",
    legal: "Legal Aid & Shelter Defense",
    social: "Social Services & Care Coordination",
    english: "English Lessons & Language School",
    other: "Other Care / Auxiliary Aid",
    continueBtn: "Continue →",
    pleaseSelect: "Please select at least one service to continue."
  },
  SP: {
    heading: "¿Cómo podemos ayudarle hoy?",
    subheading: "Por favor elija uno o más servicios de su interés. Se permiten selecciones múltiples.",
    legal: "Ayuda Legal y Defensa en Refugios",
    social: "Servicios Sociales y Coordinación de Casos",
    english: "Clases de Inglés y Escuela de Idiomas",
    other: "Otra Asistencia / Apoyo Adicional",
    continueBtn: "Continuar →",
    pleaseSelect: "Por favor seleccione al menos un servicio para continuar."
  },
  FR: {
    heading: "Comment pouvons-nous vous aider aujourd'hui?",
    subheading: "Veuillez choisir un ou plusieurs services qui vous intéressent. Vous pouvez faire plusieurs choix.",
    legal: "Aide Juridique et Défense Logement",
    social: "Services Sociaux et Coordination des Soins",
    english: "Cours d'Anglais et Apprentissage de Langue",
    other: "Autre Aide / Soutien Auxiliaire",
    continueBtn: "Continuer →",
    pleaseSelect: "Veuillez sélectionner au moins un service pour continuer."
  },
  AR: {
    heading: "كيف يمكننا مساعدتك اليوم؟",
    subheading: "يرجى اختيار خدمة واحدة أو أكثر تهمك. يمكنك تحديد خيارات متعددة.",
    legal: "المساعدة القانونية والدفاع عن المأوى",
    social: "الخدمات الاجتماعية وتنسيق الرعاية",
    english: "حصص اللغة الإنجليزية والتمكين اللغوي",
    other: "مساعدات أخرى / رعاية إضافية",
    continueBtn: "استمرار ←",
    pleaseSelect: "يرجى تحديد خدمة واحدة على الأقل للاستمرار."
  }
};

const socialIntakeTranslation: Record<string, any> = {
  HT: {
    title: "Fòm Konfidansyèl Sèvis Sosyal sou Plas",
    subtitle: "Enfòmasyon Pwoteje ak Sekirite",
    fullName: "Non Konplè (jan li parèt nan dokiman ou yo)",
    dob: "Dat Nesans (si konnen)",
    phone: "Nimewo Telefòn Prensipal",
    whatsapp: "WhatsApp oswa nimewo mesajri (si diferan)",
    address: "Adrès Aktyèl / Kote Abri a",
    emergency: "Kontakt Ijans (Non, Relasyon, ak Nimewo Telefòn)",
    relationship: "Sitiyasyon Sentimental",
    howHelp: "Èd Prensipal Y ap Chèche Kounye a",
    specifyOther: "Tanpri presize",
    submitBtn: "✔ Soumèt Fòm Sèvis Sosyal",
    dropdowns: {
      single: "Selibatè",
      married: "Marye / Inyon Sivil",
      divorced: "Divòse",
      separated: "Separe",
      seeingSomeone: "Nan yon relasyon",
      dontWantToSay: "Prefere pa di",
      other: "Lòt estati",
      helpList: {
        housing: "Asistans Lojman ak Abri",
        violence: "Vyolans Domestik / Swen Patnè Entim",
        docs: "Èd Dokiman Idantite Prensipal",
        otherDocs: "Lòt dokiman ofisyèl / papye",
        healthcare: "Aksè a Swen Sante / Medikal",
        pantries: "Sekirite Alimantè / Asistans Pantri Lokal",
        employment: "Oryantasyon Travay ak Anplwa",
        other: "Lòt demann spesyalize"
      }
    }
  },
  EN: {
    title: "On-Site Social Services Confidential Intake",
    subtitle: "High-Sanctuary Information Intake",
    fullName: "Full Name (as it appears in your documents)",
    dob: "Date of Birth (if known)",
    phone: "Primary Phone Number",
    whatsapp: "WhatsApp or messaging number linked phone (if different)",
    address: "Current Living Address / Shelter Location",
    emergency: "Emergency Contact (Name, Relation, and Phone Number)",
    relationship: "Relationship Status",
    howHelp: "Current Primary Help Seeking",
    specifyOther: "Please specify",
    submitBtn: "✔ Submit Social Services Intake",
    dropdowns: {
      single: "Single",
      married: "Married / Civil Union",
      divorced: "Divorced",
      separated: "Separated",
      seeingSomeone: "Currently seeing someone",
      dontWantToSay: "Prefer not to say",
      other: "Other Status",
      helpList: {
        housing: "Housing & Shelter Assistance",
        violence: "Domestic Violence / Intimate Partner Care",
        docs: "Primary Identity Document Help",
        otherDocs: "Other official documentations / papers",
        healthcare: "Accessing Health / Medical care",
        pantries: "Food security / local pantry assistance",
        employment: "Employment & Labor orientation",
        other: "Other specialized request"
      }
    }
  },
  SP: {
    title: "Formulario Confidencial de Servicios Sociales",
    subtitle: "Registro de Información Protegido",
    fullName: "Nombre Completo (como aparece en sus documentos)",
    dob: "Fecha de Nacimiento (si la conoce)",
    phone: "Teléfono Principal de Contacto",
    whatsapp: "Teléfono asociado a WhatsApp (si es diferente)",
    address: "Dirección de Residencia Actual / Nombre de Refugio",
    emergency: "Contacto de Emergencia (Nombre, Parentesco y Teléfono)",
    relationship: "Estado Civil / Situación de Relación",
    howHelp: "Servicio de Asistencia Principal Solicitado",
    specifyOther: "Por favor especifique",
    submitBtn: "✔ Enviar Formulario de Servicios Sociales",
    dropdowns: {
      single: "Soltero/a",
      married: "Casado/a / Unión Libre",
      divorced: "Divorciado/a",
      separated: "Separado/a",
      seeingSomeone: "En una relación",
      dontWantToSay: "Prefiero no decirlo",
      other: "Otro estado",
      helpList: {
        housing: "Asistencia para Vivienda y Refugio",
        violence: "Soporte de Violencia Doméstica / Cuidado Personal",
        docs: "Ayuda con Documentación de Identidad Primaria",
        otherDocs: "Otros trámites / documentos oficiales",
        healthcare: "Acceso a Salud / Servicios Médicos",
        pantries: "Seguridad alimentaria / despensa de alimentos",
        employment: "Orientación Laboral y Empleo",
        other: "Otra solicitud especializada"
      }
    }
  },
  FR: {
    title: "Formulaire de Services Sociaux Confidentiel",
    subtitle: "Enregistrement Sécurisé de l'Information",
    fullName: "Nom Complet (tel qu'il apparaît sur vos documents)",
    dob: "Date de Naissance (si connue)",
    phone: "Numéro de Téléphone Principal",
    whatsapp: "WhatsApp ou messagerie liée (si différent)",
    address: "Adresse Actuelle / Localisation de l'Hébergement",
    emergency: "Contact d'Urgence (Nom, Relation et Téléphone)",
    relationship: "Statut Relationnel",
    howHelp: "Soutien Principal Recherché",
    specifyOther: "Veuillez préciser",
    submitBtn: "✔ Soumettre le Formulaire de Services Sociaux",
    dropdowns: {
      single: "Célibataire",
      married: "Marié(e) / PACS",
      divorced: "Divorcé(e)",
      separated: "Séparé(e)",
      seeingSomeone: "En couple",
      dontWantToSay: "Préfère ne pas répondre",
      other: "Autre statut",
      helpList: {
        housing: "Aide au Logement et Hébergement",
        violence: "Violence Domestique / Soutien Intime",
        docs: "Soutien pour Pièce d'Identité Principale",
        otherDocs: "Autres documents officiels",
        healthcare: "Accès aux Soins de Santé / Médicaux",
        pantries: "Sécurité Alimentaire / Aide de Cantine",
        employment: "Orientation pour l'Emploi et le Travail",
        other: "Autre demande spécialisée"
      }
    }
  },
  AR: {
    title: "نموذج تسجيل دخول سري للخدمات الاجتماعية في الموقع",
    subtitle: "مستودع تسجيل آمن ومضمون ومحمي تماماً لبياناتك",
    fullName: "الاسم الكامل (كما يظهر في مستنداتك ورسائلك الرسمية)",
    dob: "تاريخ الميلاد (إذا كان معروفاً)",
    phone: "رقم الهاتف الأساسي للاتصال",
    whatsapp: "الرقم المرتبط بالواتساب أو خدمات المراسلة (إذا كان مختلفاً)",
    address: "عنوان السكن الحالي / اسم وموقع المأوى",
    emergency: "جهة الاتصال في حالات الطوارئ (الاسم، صلة القرابة، ورقم الهاتف)",
    relationship: "الحالة الاجتماعية والعائلية",
    howHelp: "المساعدة الرئيسية المطلوبة حالياً",
    specifyOther: "يرجى تحديد التفاصيل",
    submitBtn: "✔ إرسال استمارة الخدمات الاجتماعية بأمان",
    dropdowns: {
      single: "أعزب / عزباء",
      married: "متزوج / متزوجة",
      divorced: "مطلق / مطلقة",
      separated: "منفصل / منفصلة",
      seeingSomeone: "أعيش علاقة عاطفية حالياً",
      dontWantToSay: "أفضل عدم الإفصاح عن التفاصيل للملأ",
      other: "حالة اجتماعية أخرى",
      helpList: {
        housing: "مساعدات الحصول على سكن أو مأوى مناسب",
        violence: "العنف المنزلي ومكافحة الانتهاكات الإنسانية",
        docs: "أوراق إثبات الشخصية والهويات الرسمية",
        otherDocs: "ترتيب المعاملات الرسمية والمستندات الحكومية الأخرى",
        healthcare: "الحصول على التغطية الطبية والرعاية الصحية العاجلة",
        pantries: "توفير الغذاء والدعم الغذائي من كافتيريا الحي",
        employment: "التوظيف والحصول على فرص العمل والعمل في المزارع",
        other: "أي خدمات متخصصة أخرى مرجوة"
      }
    }
  }
};

interface Neighbor {
  id: string;
  fullName: string;
  dateOfBirth: string;
  status: 'open' | 'pending' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  aNumber?: string;
  driveFolderId?: string;
  countryOfOrigin?: string;
}


// ── MobileSidebarContents ─────────────────────────────────────────────────────
// Shared nav content used inside the mobile drawer.
interface MobileSidebarProps {
  orgName: string; orgLogo: string; orgTagline: string;
  activeTab: string; mobileNav: (tab: string) => void;
  userRole: string; sessionAuthenticated: boolean;
  sessionUser: any; sandboxMode: boolean;
  driveConnected: boolean;
  handleConnectDrive: () => void; handleDisconnectDrive: () => void;
  setKioskModeActive: (v: boolean) => void;
  themeMode: string;
  onClose: () => void;
}

function MobileSidebarContents({
  orgName, orgLogo, orgTagline, activeTab, mobileNav,
  userRole, sessionAuthenticated, sessionUser, sandboxMode,
  driveConnected, handleConnectDrive, handleDisconnectDrive,
  setKioskModeActive, themeMode, onClose
}: MobileSidebarProps) {
  const NAV_ITEMS = [
    { id: 'neighbors',         icon: <Users size={16} />,        label: 'Neighbor files'    },
    { id: 'social-services', icon: <Heart size={16} />,        label: 'Social services' },
    { id: 'folderIndex',     icon: <FolderOpen size={16} />,   label: 'Drive folders'   },
    { id: 'bookmarks',       icon: <Globe size={16} />,        label: 'Reference links' },
    { id: 'collaboration',   icon: <Users size={16} />,        label: 'Team & calendar' },
    { id: 'settings',        icon: <SettingsIcon size={16} />, label: 'Settings'        },
    { id: 'reports',          icon: <BarChart2 size={16} />,     label: 'Grant reports'   },
    { id: 'attendance',       icon: <Calendar size={16} />,      label: 'Attendance'      },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--line)]">
        <div className="flex items-center gap-3 min-w-0">
          {orgLogo ? (
            <img src={orgLogo} alt={orgName} className="w-8 h-8 rounded object-cover shrink-0" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-8 h-8 rounded bg-[var(--ink)] text-[var(--bg)] flex items-center justify-center font-serif italic text-base font-bold shrink-0">Å</div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-xs uppercase tracking-tight truncate">{orgName}</p>
            <p className="text-[10px] text-[var(--ink-faint)] truncate font-mono">{orgTagline}</p>
          </div>
        </div>
        <button onClick={onClose} aria-label="Close navigation" className="btn btn-ghost btn-sm p-2">
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            onClick={() => mobileNav(item.id)}
            aria-current={activeTab === item.id ? 'page' : undefined}
            className={`nav-item ${activeTab === item.id ? 'nav-item-active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-5 pt-3 border-t border-[var(--line)] space-y-3">
        {/* User info */}
        {sessionAuthenticated && sessionUser && (
          <div className="px-3 py-2.5 rounded-lg bg-[var(--bg-sunken)] border border-[var(--line)]">
            <p className="text-xs font-bold truncate text-[var(--ink)]">{sessionUser.name || 'Staff advocate'}</p>
            <p className="text-[10px] text-[var(--ink-faint)] font-mono truncate">{sessionUser.email}</p>
            <p className="mt-1 text-[10px] font-bold uppercase text-[var(--brand)] font-mono">{userRole.replace(/-/g, ' ')}</p>
          </div>
        )}
        {sandboxMode && !sessionAuthenticated && (
          <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-[10px] font-bold text-amber-700 uppercase font-mono">Sandbox mode</p>
            <p className="text-[10px] text-amber-600 font-mono mt-0.5">Role: {userRole}</p>
          </div>
        )}
        {/* Kiosk launcher */}
        <button
          onClick={() => { setKioskModeActive(true); onClose(); }}
          aria-label="Launch kiosk mode"
          className="btn btn-primary w-full"
        >
          <Tv size={13} aria-hidden="true" />
          Launch kiosk
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { success, error: toastError, warning, info } = useToast();
  const [activeTab, setActiveTab] = useState<'neighbors' | 'review' | 'settings' | 'collaboration' | 'social-services'>('neighbors');
  const [isIntegrationsOpen, setIsIntegrationsOpen] = useState(false);
  const [showIntake, setShowIntake] = useState(false);
  const [staffIntakeStep, setStaffIntakeStep] = useState<'services' | 'form'>('services');
  const [selectedStaffServices, setSelectedStaffServices] = useState<string[]>([]);
  const [selectedNeighborId, setSelectedNeighborId] = useState<string | null>(null);
  // Recently opened neighbor files — session-only, newest first, max 20
  const [recentNeighborIds, setRecentNeighborIds] = useState<string[]>([]);
  const [neighborSubTab, setNeighborSubTab] = useState<'all' | 'recent'>('all');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileHeaderControlsOpen, setMobileHeaderControlsOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isWaitlistCollapsed, setIsWaitlistCollapsed] = useState(true);

  // SECURE COOPERATIVE ROLES & ACCESS PERMISSION LEVEL SEPARATION
  // Human Roles: 'director', 'manager', 'administrator', 'lawyer', 'social-worker-intern', etc.
  // Access Levels: 'manager' (high), 'content-manager' (medium-high), 'contributor' (medium), 'viewer' (low)
  const [userRole, setUserRole] = useState<string>('director');
  const [userAccessLevel, setUserAccessLevel] = useState<string>('manager');

  // AI & Metric Layout settings
  const [aiEnabled, setAiEnabled] = useState(true);
  const [mobileStatsCollapsed, setMobileStatsCollapsed] = useState(false);

  const fetchAIStatus = async () => {
    try {
      const res = await fetch('/api/settings/ai');
      if (res.ok) {
        const d = await res.json().catch(() => ({}));
        setAiEnabled(Boolean(d.aiEnabled));
      }
    } catch { /* non-critical — silent fail */ }
  };

  const toggleAI = async () => {
    const nextVal = !aiEnabled;
    setAiEnabled(nextVal);
    try {
      await fetch('/api/settings/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aiEnabled: nextVal })
      });
    } catch (e) {
      console.error("AI toggle fail:", e);
    }
  };

  useEffect(() => {
    fetchAIStatus();
  }, []);

  // Map Role Selection to Default Access Permissions mapping
  const handleRoleChange = (newRole: string) => {
    setUserRole(newRole);
    const norm = newRole?.toLowerCase()?.replace(/_/g, '-') || 'viewer';
    if (['director', 'manager', 'administrator', 'lawyer', 'attorney-lawyer'].includes(norm)) {
      setUserAccessLevel('manager');
    } else if (norm === 'viewer') {
      setUserAccessLevel('viewer');
    } else {
      setUserAccessLevel('contributor');
    }
  };

  // GUEST KIOSK MODAL STATE
  const [kioskModeActive, setKioskModeActive] = useState(false);
  const [kioskExitCode, setKioskExitCode] = useState("");
  const [showKioskExitPrompt, setShowKioskExitPrompt] = useState(false);

  // GLOBAL VISUAL STYLE AND ACCESSIBILITY SPECIFICATIONS STATE
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'warm' | 'compact'>('light');
  const [fontSizeMultiplier, setFontSizeMultiplier] = useState<'small' | 'medium' | 'large' | 'humongous'>('medium');
  const [highContrastActive, setHighContrastActive] = useState(false);
  const [settingsSavedMessage, setSettingsSavedMessage] = useState<string | null>(null);

  // CUSTOM THEME LAYOUT STATES
  const [customPrimaryColor, setCustomPrimaryColor] = useState(() => localStorage.getItem('customPrimaryColor') || '#4F46E5');
  const [customBgColor, setCustomBgColor] = useState(() => localStorage.getItem('customBgColor') || '#FAF6EE');
  const [customSidebarColor, setCustomSidebarColor] = useState(() => localStorage.getItem('customSidebarColor') || '#1E1B4B');
  const [customAccentColor, setCustomAccentColor] = useState(() => localStorage.getItem('customAccentColor') || '#10B981');
  const [customBorderRadius, setCustomBorderRadius] = useState(() => localStorage.getItem('customBorderRadius') || '4px');
  const [customThemeActive, setCustomThemeActive] = useState(() => localStorage.getItem('customThemeActive') === 'true');

  const [panelConfig, setPanelConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('elbarrio_panel_config');
      return saved ? JSON.parse(saved) : { showStats: true, showQuickTodos: true, showActivities: true, showShortcuts: true };
    } catch {
      return { showStats: true, showQuickTodos: true, showActivities: true, showShortcuts: true };
    }
  });

  // LAWYER REVIEW CONSOLE DATA STATES
  const [unreviewedFolderIndices, setUnreviewedFolderIndices] = useState<any[]>([]);
  const [unreviewedDocuments, setUnreviewedDocuments] = useState<any[]>([]);
  const [reviewBoxLoading, setReviewBoxLoading] = useState(false);

  // Slack Integration Config states managed live in Dashboard
  const [slackWebhookUrl, setSlackWebhookUrl] = useState("");
  const [slackNotificationsOn, setSlackNotificationsOn] = useState(false);
  const [slackSaving, setSlackSaving] = useState(false);
  const [slackStatusMessage, setSlackStatusMessage] = useState("");

  // Core database lists State
  const [neighbors, setClients] = useState<Neighbor[]>([]);
  const [stats, setStats] = useState([
    { label: 'Active Cases', value: '0', icon: Scale },
    { label: 'Pending Cases', value: '0', icon: Clock },
    { label: 'High Priority', value: '0', icon: AlertCircle },
  ]);
  const [loading, setLoading] = useState(true);

  // Google Drive Integration state
  const [driveConnected, setDriveConnected] = useState(false);
  const [rootFolderId, setRootFolderId] = useState("");
  const [driveChecking, setDriveChecking] = useState(false);

  // KIOSK NEIGHBOR BROWSER & ORG SETTINGS STATES
  const [internalKioskSubTab, setInternalKioskSubTab] = useState<string>('language_select');
  const [kioskHistory, setKioskHistory] = useState<string[]>([]);
  const [kioskForwardHistory, setKioskForwardHistory] = useState<string[]>([]);

  const kioskSubTab = internalKioskSubTab;

  const setKioskSubTab = (newTab: string | ((prev: string) => string)) => {
    const targetTab = typeof newTab === 'function' ? newTab(internalKioskSubTab) : newTab;
    if (targetTab !== internalKioskSubTab) {
      setKioskHistory(prev => [...prev, internalKioskSubTab]);
      setKioskForwardHistory([]); // clear forward history on new step
      setInternalKioskSubTab(targetTab);
    }
  };

  const mobileNav = (tab: string) => {
    setActiveTab(tab as any);
    setSelectedNeighborId(null);
    setMobileSidebarOpen(false);
  };


  // Map a card colour name to Tailwind border/hover/bg classes for the kiosk
  const kioskCardColorClass = (color: string): string => {
    const map: Record<string, string> = {
      indigo:  'border-indigo-200/80 hover:border-indigo-600 hover:bg-indigo-50/10',
      teal:    'border-teal-200/80   hover:border-teal-600   hover:bg-teal-50/10',
      emerald: 'border-emerald-200   hover:border-emerald-600 hover:bg-emerald-50/10',
      sky:     'border-sky-200       hover:border-sky-600     hover:bg-sky-50/10',
      purple:  'border-purple-200    hover:border-purple-600  hover:bg-purple-50/10',
      rose:    'border-rose-200      hover:border-rose-600    hover:bg-rose-50/10',
      amber:   'border-amber-200     hover:border-amber-600   hover:bg-amber-50/10',
      blue:    'border-blue-200      hover:border-blue-600    hover:bg-blue-50/10',
      green:   'border-green-200     hover:border-green-600   hover:bg-green-50/10',
      orange:  'border-orange-200    hover:border-orange-600  hover:bg-orange-50/10',
    };
    return map[color] || map.indigo;
  };

  // Get the localised label for a kiosk card in the active language
  const kioskCardLabel = (card: any): string => {
    if (kioskLang === 'EN') return card.label;
    return card.translations?.[kioskLang] || card.label;
  };

  const handleKioskBack = () => {
    if (kioskHistory.length === 0) return;
    const prev = kioskHistory[kioskHistory.length - 1];
    setKioskHistory(prevList => prevList.slice(0, prevList.length - 1));
    setKioskForwardHistory(forwardList => [internalKioskSubTab, ...forwardList]);
    setInternalKioskSubTab(prev);
  };

  const handleKioskForward = () => {
    if (kioskForwardHistory.length === 0) return;
    const nextVal = kioskForwardHistory[0];
    setKioskForwardHistory(forwardList => forwardList.slice(1));
    setKioskHistory(prevList => [...prevList, internalKioskSubTab]);
    setInternalKioskSubTab(nextVal);
  };

  // GLOBAL UNDO / REDO STATES
  const [undoStatus, setUndoStatus] = useState({ canUndo: false, canRedo: false, undoCount: 0, redoCount: 0 });

  const fetchUndoStatus = async () => {
    try {
      const res = await fetch('/api/undo-redo-status');
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data) setUndoStatus(data);
      }
    } catch { /* non-critical */ }
  };

  const handleGlobalUndo = async () => {
    try {
      const res = await fetch('/api/undo', { method: 'POST' });
      if (res.ok) {
        await fetchIntakesData();
        await fetchUndoStatus();
      }
    } catch (err) {
      console.error("Global undo failed", err);
    }
  };

  const handleGlobalRedo = async () => {
    try {
      const res = await fetch('/api/redo', { method: 'POST' });
      if (res.ok) {
        await fetchIntakesData();
        await fetchUndoStatus();
      }
    } catch (err) {
      console.error("Global redo failed", err);
    }
  };

  const [kioskSelectedClientId, setKioskSelectedClientId] = useState<string | null>(null);
  const [kioskSearchQuery, setKioskSearchQuery] = useState("");

  // STATE FOR LOCAL NOTIFICATIONS & RE-DIRECTION FLOWS
  const [notifications, setNotifications] = useState<any[]>([]);
  const [kioskSelectedServices, setKioskSelectedServices] = useState<string[]>([]);
  // Dynamic kiosk service cards loaded from settings
  const [kioskServiceCards, setKioskServiceCards] = useState<any[]>([]);
  
  // Custom Social Services form field states
  const [socialFullName, setSocialFullName] = useState("");
  const [socialDob, setSocialDob] = useState("");
  const [socialPhone, setSocialPhone] = useState("");
  const [socialWhatsappPhone, setSocialWhatsappPhone] = useState("");
  const [socialCurrentAddress, setSocialCurrentAddress] = useState("");
  const [socialEmergencyContact, setSocialEmergencyContact] = useState("");
  const [socialRelationshipStatus, setSocialRelationshipStatus] = useState("single");
  const [socialOtherRelationship, setSocialOtherRelationship] = useState("");
  const [socialHelpCategory, setSocialHelpCategory] = useState("housing");
  const [socialOtherHelp, setSocialOtherHelp] = useState("");

  // WAITLIST & CUSTOM CATEGORIES STATES
  const [waitlistData, setWaitlistData] = useState<any[]>([]);
  const [staffVolunteers, setStaffVolunteers] = useState<any[]>([]);
  const [customCategories, setCustomCategories] = useState<string[]>(['legal aid', 'social services', 'English class', 'other']);
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [showCustomizeCategories, setShowCustomizeCategories] = useState(false);
  const [caseSearchQuery, setCaseSearchQuery] = useState("");

  const [kioskCheckInName, setKioskCheckInName] = useState("");
  const [kioskCheckInPhone, setKioskCheckInPhone] = useState("");
  const [kioskCheckInANumber, setKioskCheckInANumber] = useState("");
  const [kioskCheckInEmail, setKioskCheckInEmail] = useState("");
  const [kioskCheckInService, setKioskCheckInService] = useState("");
  const [checkInSuccessMsg, setCheckInSuccessMsg] = useState("");
  const [kioskLang, setKioskLang] = useState<'EN' | 'SP' | 'FR' | 'AR' | 'HT'>('EN');
  const [isFirstTimeVis, setIsFirstTimeVis] = useState<boolean | null>(null);
  const [reviewActive, setReviewActive] = useState(false);

  // ZERO-LEAK ACCESS REQUEST SYSTEM STATE
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [kioskTargetClient, setKioskTargetClient] = useState<Neighbor | null>(null);
  const [kioskStatusInfo, setKioskStatusInfo] = useState<{status: string, requestId?: string, volunteerName?: string} | null>(null);
  const [selectedVolunteerId, setSelectedVolunteerId] = useState("");
  const [kioskExitEmail, setKioskExitEmail] = useState("");
  const [kioskExitRank, setKioskExitRank] = useState("director");

  // Global confirm dialog state (replaces window.confirm)
  const [confirmState, setConfirmState] = useState<{
    open: boolean; title: string; message: string;
    onConfirm: () => void; destructive?: boolean;
  }>({ open: false, title: '', message: '', onConfirm: () => {}, destructive: false });
  const showConfirm = (title: string, message: string, onConfirm: () => void, destructive = false) => {
    setConfirmState({ open: true, title, message, onConfirm, destructive });
  };

  const [orgName, setOrgName] = useState("");
  const [orgLogo, setOrgLogo] = useState("");
  const [orgTagline, setOrgTagline] = useState("Confidential Legal Aid & Social Services");
  const [directorEmail, setDirectorEmail] = useState("director@yourdomain.org");
  const [defaultNeighborFolderId, setDefaultNeighborFolderId] = useState("root-legal-aid-drive/neighbors");
  const [defaultTemplatesFolderId, setDefaultTemplatesFolderId] = useState("root-legal-aid-drive/templates");
  const [defaultInstructionsFolderId, setDefaultInstructionsFolderId] = useState("root-legal-aid-drive/instructions");
  const [orgSaving, setOrgSaving] = useState(false);
  const [orgStatusMessage, setOrgStatusMessage] = useState("");

  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [folderIndex, setFolderIndex] = useState<any[]>([]);
  const [downloadLogs, setDownloadLogs] = useState<any[]>([]);
  const [isInternetOnline, setIsInternetOnline] = useState(true);
  const [openedDocsInSession, setOpenedDocsInSession] = useState<Record<string, string[]>>({});

  // Custom Intake Fields & Master Templates settings state
  const [intakeFields, setIntakeFields] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [templatesSaving, setTemplatesSaving] = useState(false);
  const [fieldsSaving, setFieldsSaving] = useState(false);

  // --- GOOGLE OAUTH SECURITY HANDSHAKE STATE AND CONTROLLERS ---
  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionAuthenticated, setSessionAuthenticated] = useState(false);
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [sandboxMode, setSandboxMode] = useState(true);

  // Roster Management State variables
  const [staffUsers, setStaffUsers] = useState<any[]>([]);
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffRole, setNewStaffRole] = useState("social-worker-intern");
  const [newStaffName, setNewStaffName] = useState("");
  const [staffStatusMsg, setStaffStatusMsg] = useState("");

  const checkStaffSession = async () => {
    try {
      const resp = await fetch("/api/auth/staff-status");
      const data = await resp.json();
      setSandboxMode(data.sandboxMode);
      if (data.authenticated) {
        setSessionAuthenticated(true);
        setSessionUser(data);
        setUserRole(data.role);
      } else {
        setSessionAuthenticated(false);
        setSessionUser(null);
        if (data.sandboxMode) {
          // sandbox mock active, lets allow selector role
          setUserRole(userRole || 'manager');
        } else {
          // In real secure mode, unauthenticated users must start as a strict read-only viewer
          setUserRole('viewer');
        }
      }
    } catch (err) {
      console.error("Staff session inquiry failed:", err);
    } finally {
      setSessionLoading(false);
    }
  };

  const handleStaffLogin = async () => {
    try {
      const resp = await fetch("/api/auth/staff-url");
      const data = await resp.json();
      if (data.url) {
        const child = window.open(data.url, "staff_oauth_gate", "width=550,height=650");
        if (!child) {
          toastError("Popup blocked! Access denied. Please allow popups for the secure staff portal.");
        }
      }
    } catch (err) {
      console.error("Unable to request Google OAuth URL: ", err);
    }
  };

  const handleStaffLogout = async () => {
    try {
      await fetch("/api/auth/staff-logout", { method: "POST" });
      setSessionAuthenticated(false);
      setSessionUser(null);
      setUserRole('viewer');
      window.location.reload();
    } catch (err) {
      console.error("Unable to execute staff log out: ", err);
    }
  };

  // Staff WHitelist roster helpers with simulation header compliance
  const fetchStaffUsers = async () => {
    try {
      const resp = await fetch("/api/settings/staff-users", {
        headers: { "x-user-role": userRole }
      });
      if (resp.ok) {
        const data = await resp.json();
        setStaffUsers(data);
      }
    } catch (err) {
      console.error("Failed to load staff list:", err);
    }
  };

  const handleAddStaffUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffEmail || !newStaffRole) return;
    try {
      const resp = await fetch("/api/settings/staff-users/add", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-user-role": userRole
        },
        body: JSON.stringify({
          email: newStaffEmail,
          name: newStaffName,
          role: newStaffRole
        })
      });
      const data = await resp.json();
      if (resp.ok) {
        setStaffUsers(data.staffUsers || []);
        setNewStaffEmail("");
        setNewStaffName("");
        setNewStaffRole("social-worker-intern");
        setStaffStatusMsg("Staff member whitelisted.");
        setTimeout(() => setStaffStatusMsg(""), 3000);
      } else {
        setStaffStatusMsg(data.message || "Failed to add.");
      }
    } catch (err: any) {
      setStaffStatusMsg(err?.message || "Error occurred.");
    }
  };

  const handleRemoveStaffUser = async (email: string) => {
    showConfirm('Remove staff member', `Remove ${email} from the authorized roster? They will lose all access on next login.`, async () => { /* proceed with removal */

    try {
      const resp = await fetch(`/api/settings/staff-users/${encodeURIComponent(email)}`, {
        method: "DELETE",
        headers: { "x-user-role": userRole }
      });
      const data = await resp.json();
      if (resp.ok) {
        setStaffUsers(data.staffUsers || []);
        setStaffStatusMsg("Staff member removed from roster.");
        setTimeout(() => setStaffStatusMsg(""), 3500);
      } else {
        setStaffStatusMsg(data.message || "Failed to remove.");
      }
    } catch (err: any) {
      setStaffStatusMsg(err?.message || "Error occurred.");
    }
  };

  // Human-promotions helper to update accessLevels, roles, names, and day-signIns
  const handleUpdateStaffUser = async (email: string, fields: { role?: string, accessLevel?: string, name?: string, signIns?: string[] }) => {
    try {
      const resp = await fetch("/api/settings/staff-users/update", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-user-role": userRole
        },
        body: JSON.stringify({ email, ...fields })
      });
      if (resp.ok) {
        const data = await resp.json();
        setStaffUsers(data.staffUsers || []);
        setStaffStatusMsg("Staff member updated successfully.");
        setTimeout(() => setStaffStatusMsg(""), 3000);
      }
    } catch (err: any) {
      console.error("Failed to update staff user:", err);
    }
  };

  // Auto-collapse sidebar on smaller screens (tablets and phones)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarCollapsed(true);
      } else {
        setSidebarCollapsed(false);
      }
    };
    handleResize(); // trigger once on mount
    window.addEventListener('resize', handleResize);
    const closeSidebar = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobileSidebarOpen(false); };
    window.addEventListener('keydown', closeSidebar);
      // Keyboard shortcut: [ to toggle sidebar
      useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
          if (e.key === '[' && !e.ctrlKey && !e.metaKey &&
              !(e.target instanceof HTMLInputElement) &&
              !(e.target instanceof HTMLTextAreaElement)) {
            setSidebarCollapsed(c => !c);
          }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
      }, []);
    
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', closeSidebar);
    };
  }, []);

  useEffect(() => {
    checkStaffSession();
    fetchIntakesData();
    checkDriveStatus();
    fetchSlackConfig();
    fetchOrgSettings();
    fetchWaitlistData();
    fetchServiceCategories();
    fetchIntakeFields();
    fetchTemplates();
    fetchStaffUsers();
    fetchUndoStatus();

    // Register messages listener for drive / staff authentication popup
    const handleOauthMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        setDriveConnected(true);
        checkDriveStatus();
        fetchIntakesData();
      }
      if (event.data?.type === 'STAFF_LOGIN_SUCCESS') {
        checkStaffSession();
        fetchStaffUsers();
        fetchIntakesData();
      }
    };
    window.addEventListener('message', handleOauthMessage);
    return () => window.removeEventListener('message', handleOauthMessage);
  }, []);

  const fetchIntakeFields = async () => {
    try {
      const resp = await fetch('/api/settings/intake-fields');
      if (resp.ok) {
        setIntakeFields(await resp.json());
      }
    } catch (e) {
      console.error("Intake fields fetch error", e);
    }
  };

  const fetchTemplates = async () => {
    try {
      const resp = await fetch('/api/templates');
      if (resp.ok) {
        setTemplates(await resp.json());
      }
    } catch (e) {
      console.error("Templates fetch error", e);
    }
  };

  // State & handler variables for editing Intake fields customizer schema
  const [newFieldId, setNewFieldId] = useState("");
  const [newFieldStep, setNewFieldStep] = useState(1);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldType, setNewFieldType] = useState("short_answer");
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [newFieldOptions, setNewFieldOptions] = useState("");
  const [editingFieldIdx, setEditingFieldIdx] = useState<number | null>(null);

  // State & handler variables for editing global master templates bank
  const [newTemplateId, setNewTemplateId] = useState<string | null>(null);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [newTemplateCategory, setNewTemplateCategory] = useState("General Filing");
  const [newTemplateContent, setNewTemplateContent] = useState("");
  const [newTemplateInstruction, setNewTemplateInstruction] = useState("");
  const [newTemplateDriveId, setNewTemplateDriveId] = useState("");
  const [newTemplateDriveLink, setNewTemplateDriveLink] = useState("");

  const handleSaveIntakeField = async () => {
    if (!newFieldId.trim() || !newFieldLabel.trim()) {
      info("Please provide both a Field Unique ID and a Question Label.");
      return;
    }

    setFieldsSaving(true);
    try {
      const fieldObj = {
        id: newFieldId.trim(),
        step: Number(newFieldStep),
        label: newFieldLabel.trim(),
        type: newFieldType,
        required: newFieldRequired,
        options: newFieldOptions ? newFieldOptions.split(",").map(s => s.trim()).filter(Boolean) : undefined,
        placeholder: "Enter details..."
      };

      let updatedList = [...intakeFields];
      if (editingFieldIdx !== null) {
        updatedList[editingFieldIdx] = fieldObj;
      } else {
        // Prevent duplicate IDs
        if (updatedList.some(x => x.id === fieldObj.id)) {
          toastError(`A field with ID '${fieldObj.id}' already exists. Please choose a unique key.`);
          setFieldsSaving(false);
          return;
        }
        updatedList.push(fieldObj);
      }

      const res = await fetch("/api/settings/intake-fields", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-role": userRole
        },
        body: JSON.stringify({ fields: updatedList, role: userRole })
      });

      if (res.ok) {
        const data = await res.json();
        setIntakeFields(data.fields);
        // Reset editor form
        setNewFieldId("");
        setNewFieldLabel("");
        setNewFieldStep(1);
        setNewFieldType("short_answer");
        setNewFieldRequired(false);
        setNewFieldOptions("");
        setEditingFieldIdx(null);
        success("✓ Intake form custom schema updated successfully.");
      } else {
        const error = await res.json();
        toastError(`Error: ${error.message || "Failed to update intake fields."}`);
      }
    } catch (e) {
      console.error(e);
      toastError("Network error updating intake fields.");
    } finally {
      setFieldsSaving(false);
    }
  };

  const handleRemoveIntakeField = async (index: number) => {
    showConfirm("Remove intake field", "Are you sure you want to remove this data field? This will modify the intake form structure immediately.", async () => {
    setFieldsSaving(true);
    try {
      const updatedList = intakeFields.filter((_, i) => i !== index);
      const res = await fetch("/api/settings/intake-fields", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-role": userRole
        },
        body: JSON.stringify({ fields: updatedList, role: userRole })
      });

      if (res.ok) {
        const data = await res.json();
        setIntakeFields(data.fields);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setFieldsSaving(false);
    }
  };

  // Manage templates original bank mutations
  const handleSaveTemplateOriginal = async () => {
    if (!newTemplateName.trim() || !newTemplateContent.trim()) {
      toastError("Name and Template Body text content are required.");
      return;
    }

    setTemplatesSaving(true);
    try {
      const payload = {
        name: newTemplateName.trim(),
        category: newTemplateCategory.trim(),
        content: newTemplateContent,
        instructionFolderLink: newTemplateInstruction.trim(),
        googleDriveFileId: newTemplateDriveId.trim(),
        googleDriveFileLink: newTemplateDriveLink.trim(),
        role: userRole
      };

      const url = newTemplateId ? `/api/templates/${newTemplateId}` : "/api/templates";
      const method = newTemplateId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-user-role": userRole
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        // Reset form
        setNewTemplateId(null);
        setNewTemplateName("");
        setNewTemplateCategory("General Filing");
        setNewTemplateContent("");
        setNewTemplateInstruction("");
        setNewTemplateDriveId("");
        setNewTemplateDriveLink("");
        fetchTemplates();
        success("✓ Original Template successfully recorded.");
      } else {
        const err = await res.json();
        toastError(`Failed: ${err.message}`);
      }
    } catch (e) {
      console.error(e);
      toastError("Network failure saving master cases outline.");
    } finally {
      setTemplatesSaving(false);
    }
  };

  const handleSyncTemplateFromDrive = async (tempId: string) => {
    try {
      const res = await fetch(`/api/templates/${tempId}/sync`, {
        method: "POST",
        headers: { "x-user-role": userRole }
      });
      if (res.ok) {
        const data = await res.json();
        success("Template synced with Google Drive: " + data.template.googleDriveFileId);
        fetchTemplates();
      } else {
        const err = await res.json();
        toastError("Sync failed: " + err.message);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchOrgSettings = async () => {
    try {
       const resp = await fetch('/api/settings/org');
       if (resp.ok) {
         const d = await resp.json();
         setOrgName(d.orgName || "Your Organization");
         setOrgLogo(d.orgLogo || "");
         setOrgTagline(d.orgTagline || "");
         setDirectorEmail(d.directorEmail || "director@yourdomain.org");
         setDefaultNeighborFolderId(d.defaultNeighborFolderId || "root-legal-aid-drive/neighbors");
         setDefaultTemplatesFolderId(d.defaultTemplatesFolderId || "root-legal-aid-drive/templates");
         setDefaultInstructionsFolderId(d.defaultInstructionsFolderId || "root-legal-aid-drive/instructions");
       }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchWaitlistData = async () => {
    try {
      const resp = await fetch('/api/waitlist');
      if (resp.ok) {
        setWaitlistData(await resp.json());
      }
    } catch (e) {
      console.error("Waitlist fetch error", e);
    }
  };

  const fetchServiceCategories = async () => {
    try {
      const resp = await fetch('/api/settings/categories');
      if (resp.ok) {
        const cats = await resp.json();
        if (Array.isArray(cats) && cats.length > 0) {
          setCustomCategories(cats);
        }
      }
    } catch (e) {
      console.error("Service categories fetch error", e);
    }
  };

  const handleKioskCheckIn = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!kioskCheckInName.trim() || !kioskCheckInPhone.trim()) {
      toastError("Name and Phone are required for check-in registry.");
      return;
    }

    // Auto-generate service text from selection
    let finalizedService = kioskCheckInService || 'other';
    if (kioskSelectedServices.length > 0) {
      finalizedService = kioskSelectedServices.join(', ');
    }

    try {
      const resp = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: kioskCheckInName,
          cellPhone: kioskCheckInPhone,
          aNumber: kioskCheckInANumber,
          email: kioskCheckInEmail,
          serviceCategory: finalizedService,
          selectedServices: kioskSelectedServices
        })
      });
      if (resp.ok) {
        let msg = "";
        if (kioskSelectedServices.includes('english-lessons') || routesFor('english')) {
          msg = kioskLang === 'EN' ? "You are checked-in and someone will be with you shortly." :
                kioskLang === 'SP' ? "Está registrado y alguien estará con usted en breve." :
                kioskLang === 'FR' ? "Vous êtes enregistré et quelqu'un sera avec vous sous peu." :
                "تم تسجيل دخولك بنجاح، وسيكون شخص ما معك قريباً.";
        } else {
          msg = kioskLang === 'EN' ? "✓ Thank you! You have been added to our live reception wait line. A volunteer advocate will assist you very shortly." :
                kioskLang === 'SP' ? "✓ ¡Gracias! Ha sido agregado a nuestra lista de espera de recepción. Un asesor le atenderá brevemente." :
                kioskLang === 'FR' ? "✓ Merci! Vous avez été ajouté à notre file d'attente de réception. Un conseiller vous assistera dans un instant." :
                "✓ شكراً لك! تم إضافتك لخط الانتظار في صالة الاستقبال الكبرى، وسيتولى أحد المتطوعين المعنيين مساعدتك قريباً.";
        }

        setCheckInSuccessMsg(msg);
        setKioskCheckInName("");
        setKioskCheckInPhone("");
        setKioskCheckInANumber("");
        setKioskCheckInEmail("");
        setKioskCheckInService("");
        setKioskSelectedServices([]);
        setIsFirstTimeVis(null);
        setReviewActive(false);
        setKioskSubTab("landing");
        fetchWaitlistData();
        setTimeout(() => setCheckInSuccessMsg(""), 12000);
      } else {
        toastError("Waitlist check-in registry failed. Please consult a volunteer chief.");
      }
    } catch (e) {
      console.error(e);
      toastError("Network checkpoint timeout.");
    }
  };

  const handleContinueFromServices = () => {
    if (kioskSelectedServices.length === 0) {
      warning(serviceSelectionTranslations[kioskLang].pleaseSelect);
      return;
    }

    // Dynamic routing: respect routesTo from manager-configured cards
    const activeKioskCards = Array.isArray(kioskServiceCards) ? kioskServiceCards : [];
    const routesFor = (routeTo: string) =>
      kioskSelectedServices.some(selId => {
        const card = activeKioskCards.find((c: any) => c.id === selId);
        return card ? card.routesTo === routeTo : false;
      });
    const wantsLegal   = kioskSelectedServices.includes('legal-aid')      || routesFor('legal');
    const wantsSocial  = kioskSelectedServices.includes('social-services') || kioskSelectedServices.includes('housing') || routesFor('social');

    if (isFirstTimeVis) {
      if (wantsLegal && wantsSocial) {
        setKioskSubTab("merged_intake");
      } else if (wantsLegal) {
        setKioskSubTab("intake");
      } else if (wantsSocial) {
        setKioskSubTab("social_intake");
      } else {
        // English-only, other, or custom card with routesTo:'checkin'
        setKioskSubTab("queue");
      }
    } else {
      setKioskSubTab("queue");
    }
  };

  const handleSubmitSocialIntake = async (e: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!socialFullName.trim() || !socialPhone.trim()) {
      toastError(kioskLang === 'EN' ? "Full name and phone number are required." : kioskLang === 'SP' ? "Se requiere nombre y teléfono." : kioskLang === 'FR' ? "Nom et téléphone requis." : kioskLang === 'HT' ? "Non ak telefòn obligatwa." : "الاسم ورقم الهاتف مطلوبان.");
      return;
    }

    const payload = {
      fullName: socialFullName.trim(),
      dateOfBirth: socialDob.trim(),
      currentAddress: socialCurrentAddress.trim(),
      phone: socialPhone.trim(),
      whatsapp: socialWhatsappPhone.trim() || socialPhone.trim(),
      whatsappPhone: socialWhatsappPhone.trim(),
      emergencyContact: socialEmergencyContact.trim(),
      relationshipStatus: socialRelationshipStatus,
      otherRelationshipStatus: socialOtherRelationship.trim(),
      socialServicesHelpCategory: socialHelpCategory,
      otherSocialServicesHelp: socialOtherHelp.trim(),
      preferredLanguage: kioskLang,
      needLegalAssistance: kioskSelectedServices.includes('legal-aid') ? 'yes' : 'no',
      otherServices: kioskSelectedServices.map(s => s === 'legal-aid' ? 'Legal Aid' : s === 'social-services' ? 'Social Services' : s === 'english-lessons' ? 'English Classes' : 'Other').join(', '),
      isGuestIntake: true,
      selectedServices: kioskSelectedServices
    };

    try {
      const resp = await fetch('/api/intakes', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (resp.ok) {
        const data = await resp.json();

        // Check into Waitlist
        await fetch("/api/waitlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: socialFullName.trim(),
            cellPhone: socialPhone.trim(),
            aNumber: data.aNumber || "",
            email: "",
            serviceCategory: "Social Work Intake Completed: " + (socialHelpCategory === 'other' ? socialOtherHelp.trim() : socialHelpCategory),
            selectedServices: kioskSelectedServices
          })
        });

        // Clear states
        setSocialFullName("");
        setSocialDob("");
        setSocialPhone("");
        setSocialWhatsappPhone("");
        setSocialCurrentAddress("");
        setSocialEmergencyContact("");
        setSocialRelationshipStatus("single");
        setSocialOtherRelationship("");
        setSocialHelpCategory("housing");
        setSocialOtherHelp("");

        fetchIntakesData();
        fetchWaitlistData();

        let successMsg = "";
        if (kioskSelectedServices.includes('english-lessons')) {
          successMsg = kioskLang === 'EN' ? "You are checked-in and someone will be with you shortly." :
                       kioskLang === 'SP' ? "Está registrado y alguien estará con usted en breve." :
                       kioskLang === 'FR' ? "Vous êtes enregistré et quelqu'un sera avec vous sous peu." :
                       "تم تسجيل دخولك بنجاح، وسيكون شخص ما معك قريباً.";
        } else {
          successMsg = kioskLang === 'EN' ? "Your Social Services Intake request has been received! Someone will assist you shortly." :
                       kioskLang === 'SP' ? "¡Su solicitud de servicios sociales ha sido recibida! Alguien le asistirá en breve." :
                       kioskLang === 'FR' ? "Votre demande de services sociaux a été reçue! Quelqu'un vous assistera bientôt." :
                       "تم استلام طلب الخدمات الاجتماعية الخاص بك! سيتواصل معك أحد المدافعين قريباً.";
        }

        setCheckInSuccessMsg(successMsg);
        setKioskSubTab("landing");
        setIsFirstTimeVis(null);
        setKioskSelectedServices([]);
        setTimeout(() => setCheckInSuccessMsg(""), 12000);
      } else {
        toastError("Submission failed. Please consult on-site staff.");
      }
    } catch (err) {
      console.error(err);
      toastError("Network checkpoint timeout.");
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryInput.trim()) return;
    const newList = [...customCategories, newCategoryInput.trim()];
    try {
      const resp = await fetch('/api/settings/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories: newList })
      });
      if (resp.ok) {
        setCustomCategories(newList);
        setNewCategoryInput("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemoveCategory = async (cat: string) => {
    const newList = customCategories.filter(c => c !== cat);
    try {
      const resp = await fetch('/api/settings/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories: newList })
      });
      if (resp.ok) {
        setCustomCategories(newList);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAssignWaitlist = async (id: string, volunteerId: string) => {
    const vol = volunteers.find(v => v.id === volunteerId);
    const volunteerName = vol ? vol.name : 'Assigned Volunteer';
    try {
      const resp = await fetch(`/api/waitlist/${id}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ volunteerId, volunteerName })
      });
      if (resp.ok) {
        fetchWaitlistData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCompleteWaitlist = async (id: string) => {
    try {
      const resp = await fetch(`/api/waitlist/${id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (resp.ok) {
        fetchWaitlistData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveOrgSettings = async () => {
    setOrgSaving(true);
    setOrgStatusMessage("");
    try {
      const response = await fetch('/api/settings/org', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orgName,
          orgLogo,
          orgTagline,
          directorEmail,
          defaultNeighborFolderId,
          defaultTemplatesFolderId,
          defaultInstructionsFolderId,
          role: userRole
        })
      });

      if (response.ok) {
        setOrgStatusMessage("Organization profile updated successfully.");
        setTimeout(() => setOrgStatusMessage(""), 3000);
      } else {
        const data = await response.json();
        setOrgStatusMessage(data.message || "Failed to update profile settings.");
      }
    } catch (e) {
      setOrgStatusMessage("Network error during configuration update.");
    } finally {
      setOrgSaving(false);
    }
  };

  const fetchSlackConfig = async () => {
    try {
      const response = await fetch('/api/slack/config');
      if (response.ok) {
        const d = await response.json();
        setSlackWebhookUrl(d.webhookUrl || "");
        setSlackNotificationsOn(d.enabled || false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveSlackConfig = async () => {
    setSlackSaving(true);
    setSlackStatusMessage("");
    try {
      const response = await fetch('/api/slack/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': userRole
        },
        body: JSON.stringify({
          webhookUrl: slackWebhookUrl,
          enabled: slackNotificationsOn
        })
      });

      if (response.ok) {
        setSlackStatusMessage("Slack notifications updated successfully.");
        localStorage.setItem("slack_webhook", slackWebhookUrl);
        setTimeout(() => setSlackStatusMessage(""), 3000);
      } else {
        const data = await response.json();
        setSlackStatusMessage(data.message || "Failed to update Slack configuration.");
      }
    } catch (e) {
      setSlackStatusMessage("Network authentication failed.");
    } finally {
      setSlackSaving(false);
    }
  };

  const dispatchTestSlackMessage = async () => {
    setSlackStatusMessage("Dispatching live alert test...");
    try {
      const response = await fetch('/api/slack/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl: slackWebhookUrl })
      });
      if (response.ok) {
        setSlackStatusMessage("Test incident posted directly to connected Slack channel.");
        setTimeout(() => setSlackStatusMessage(""), 4000);
      } else {
        const d = await response.json();
        setSlackStatusMessage(`Slack test rejection: ${d.message}`);
      }
    } catch (err) {
      setSlackStatusMessage("Offline webhook pipeline mismatch.");
    }
  };

  // FETCH ACCESS REQUESTS LIVE FOR STAFF MONITORING
  const fetchAccessRequests = async () => {
    try {
      const resp = await fetch(`/api/access-requests?_t=${Date.now()}`);
      if (resp.ok) {
        const data = await resp.json();
        setPendingRequests(data);
      }
    } catch (e) {
      console.error("Failed to load access requests", e);
    }
  };

  const fetchVolunteersList = async () => {
    try {
      const resp = await fetch('/api/volunteers');
      if (resp.ok) {
        const data = await resp.json();
        setVolunteers(data);
        if (data.length > 0 && !selectedVolunteerId) {
          setSelectedVolunteerId(data[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to fetch volunteers", e);
    }
  };

  const handleKioskClientClick = async (neighbor: Neighbor) => {
    setKioskTargetClient(neighbor);
    setKioskStatusInfo(null);
    try {
      const resp = await fetch(`/api/access-requests/status/${neighbor.id}`);
      if (resp.ok) {
        const info = await resp.json();
        setKioskStatusInfo(info);
        if (info.status === 'approved') {
          setKioskSelectedClientId(neighbor.id);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRequestKioskAccess = async () => {
    if (!kioskTargetClient || !selectedVolunteerId) return;
    const vol = volunteers.find(v => v.id === selectedVolunteerId);
    try {
      const resp = await fetch('/api/access-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          neighborId: kioskTargetClient.id,
          volunteerId: selectedVolunteerId,
          volunteerName: vol ? vol.name : "Staff Advocate"
        })
      });
      if (resp.ok) {
        const info = await resp.json();
        setKioskStatusInfo({
          status: 'pending',
          requestId: info.id,
          volunteerName: vol ? vol.name : "Staff Advocate"
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleApproveAccessRequest = async (requestId: string) => {
    try {
      const resp = await fetch(`/api/access-requests/${requestId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: userRole })
      });
      if (resp.ok) {
        fetchAccessRequests();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDenyAccessRequest = async (requestId: string) => {
    try {
      const resp = await fetch(`/api/access-requests/${requestId}/deny`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: userRole })
      });
      if (resp.ok) {
        fetchAccessRequests();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchNotifications = async () => {
    try {
      const resp = await fetch(`/api/notifications?_t=${Date.now()}`);
      if (resp.ok) {
        const data = await resp.json();
        setNotifications(data);
      }
    } catch (e) {
      console.error("Failed to load notifications", e);
    }
  };

  const handleClearNotification = async (id: string) => {
    try {
      const resp = await fetch("/api/notifications/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, email: sessionUser?.email || "anonymous_user" })
      });
      if (resp.ok) {
        const data = await resp.json();
        setNotifications(data.notifications || []);
      }
    } catch (e) {
      console.error("Error clearing notification", e);
    }
  };

  // Poll pending permissions on advocate dashboard
  useEffect(() => {
    fetchAccessRequests();
    fetchVolunteersList();
    if (!kioskModeActive) {
      fetchNotifications();
    }
    const interval = setInterval(() => {
      if (!kioskModeActive) {
        fetchAccessRequests();
        fetchNotifications();
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [kioskModeActive]);

  // Poll for individual neighbor lookup approval inside Kiosk
  useEffect(() => {
    if (!kioskTargetClient || !kioskStatusInfo || kioskStatusInfo.status !== 'pending') return;

    const interval = setInterval(async () => {
      try {
        const resp = await fetch(`/api/access-requests/status/${kioskTargetClient.id}`);
        if (resp.ok) {
          const info = await resp.json();
          setKioskStatusInfo(info);
          if (info.status === 'approved') {
            setKioskSelectedClientId(kioskTargetClient.id);
            clearInterval(interval);
          }
        }
      } catch (e) {
        console.error("Error polling permission", e);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [kioskTargetClient, kioskStatusInfo]);

  const fetchLawyerReviews = async () => {
    setReviewBoxLoading(true);
    try {
      const fRes = await fetch('/api/folder-index');
      if (fRes.ok) {
        const folders = await fRes.json();
        setUnreviewedFolderIndices(folders.filter((f: any) => !f.reviewed));
      }
      const dRes = await fetch('/api/documents');
      if (dRes.ok) {
        const docs = await dRes.json();
        setUnreviewedDocuments(docs.filter((d: any) => d.status === 'to_be_reviewed'));
      }
    } catch (e) {
      console.error("Failed fetching lawyer reviews:", e);
    } finally {
      setReviewBoxLoading(false);
    }
  };

  useEffect(() => {
    if (userRole === 'lawyer') {
      fetchLawyerReviews();
    }
  }, [userRole, activeTab]);

  const fetchIntakesData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/intakes');
      if (response.ok) {
        const data: Neighbor[] = await response.json();
        setClients(data);

        // Compute metrics
        const active = data.filter(c => c.status === 'open').length;
        const pending = data.filter(c => c.status === 'pending').length;
        const highPri = data.filter(c => c.priority === 'high').length;

        setStats([
          { label: 'Active Cases', value: active.toString(), icon: Scale },
          { label: 'Pending Cases', value: pending.toString(), icon: Clock },
          { label: 'High Priority', value: highPri.toString(), icon: AlertCircle },
        ]);
        
        // Synchronize Undo / Redo visual states
        fetchUndoStatus();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkDriveStatus = async () => {
    try {
      const res = await fetch('/api/auth/status');
      if (res.ok) {
        const status = await res.json();
        setDriveConnected(status.connected);
        setRootFolderId(status.rootFolderId);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Connect Shared Drive popup
  const handleConnectDrive = async () => {
    setDriveChecking(true);
    try {
      const res = await fetch('/api/auth/url');
      if (res.ok) {
        const data = await res.json();
        const popup = window.open(data.url, 'GoogleDriveOAuthPopup', 'width=630,height=750,status=no,toolbar=no,menubar=no');
        
        const timer = setInterval(() => {
          if (!popup || popup.closed) {
            clearInterval(timer);
            checkDriveStatus();
            setDriveChecking(false);
            fetchIntakesData();
          }
        }, 1000);
      }
    } catch (err) {
      console.error(err);
      setDriveChecking(false);
    }
  };

  const handleDisconnectDrive = async () => {
    try {
      const res = await fetch('/api/auth/disconnect', { method: 'POST' });
      if (res.ok) {
        setDriveConnected(false);
        checkDriveStatus();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Exit Kiosk validation step
  const handleExitKioskMode = () => {
    if (!kioskExitEmail || !kioskExitEmail.includes("@")) {
      toastError("Access Denied. Please provide a valid authorized staff email address.");
      return;
    }
    if (kioskExitCode.toLowerCase() === "exit" || kioskExitCode.toLowerCase() === "admin") {
      setUserRole(kioskExitRank);
      setKioskModeActive(false);
      setShowKioskExitPrompt(false);
      setKioskExitCode("");
      setKioskExitEmail("");
    } else {
      toastError("Invalid Passcode. Containment isolation active to safeguard neighbor records.");
    }
  };

  // Compute theme colors dynamically
  const getThemeClass = () => {
    const parts: string[] = [];
    if (customThemeActive) {
      parts.push('custom-theme-bg');
    } else {
      if (themeMode === 'dark')       parts.push('dark-mode');
      else if (themeMode === 'warm')  parts.push('warm-mode');
      // light is the default — no extra class needed
    }
    if (fontSizeMultiplier === 'small')     parts.push('[--text-body:12px]');
    else if (fontSizeMultiplier === 'large') parts.push('[--text-body:15px]');
    else if (fontSizeMultiplier === 'humongous') parts.push('[--text-body:17px]');
    if (highContrastActive) parts.push('high-contrast');
    return parts.join(' ');
  };

  if (!sessionAuthenticated && !sandboxMode && !kioskModeActive) {
    return (
      <div className={`flex min-h-screen items-center justify-center bg-slate-100 font-mono p-4 ${getThemeClass()}`}>
        <div className="w-full max-w-md bg-white border border-slate-350 rounded p-8 space-y-8 text-neutral-800 shadow-md">
          {/* Logo Heading */}
          <div className="text-center space-y-3">
            {orgLogo ? (
              <img 
                src={orgLogo} 
                alt={orgName} 
                className="w-16 h-16 rounded object-cover mx-auto border border-slate-350 animate-pulse" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-16 h-16 rounded bg-slate-900 text-white dark:bg-white dark:text-black flex items-center justify-center font-serif italic text-2xl font-bold mx-auto">
                Å
              </div>
            )}
            <div className="space-y-1">
              <h1 className="text-xs font-extrabold uppercase tracking-widest text-indigo-950 font-sans">{orgName}</h1>
              <p className="text-[9px] text-zinc-500 uppercase tracking-wider">{orgTagline || "Secure Hub"}</p>
            </div>
          </div>

          <div className="p-4 bg-indigo-50 border border-indigo-200 text-indigo-950 rounded space-y-2 text-xs">
            <h2 className="font-extrabold text-[10px] uppercase tracking-wider flex items-center gap-1 text-indigo-950">
              <AlertCircle size={12} className="text-indigo-700 shrink-0 animate-bounce" />
              <span>Advocate & Staff Portal Restricted</span>
            </h2>
            <p className="text-[9.5px] leading-relaxed opacity-90">
              Only whitelisted attorneys, case managers, and staff volunteers of our organization can enter this dashboard. Google authorization is active to protect neighbor privacy.
            </p>
          </div>

          <div className="space-y-3">
            <button 
              onClick={handleStaffLogin}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-widest rounded transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <Key size={14} />
              <span>Sign In with Google Account</span>
            </button>

            <button 
              onClick={() => setKioskModeActive(true)}
              className="w-full py-2.5 border border-slate-350 text-slate-800 bg-slate-50 hover:bg-slate-100 font-bold text-[10px] uppercase tracking-wider rounded transition-all flex items-center justify-center gap-2"
            >
              <Tv size={12} />
              <span>Launch tablet self-check-in / Kiosk</span>
            </button>
          </div>

          <div className="text-center border-t border-slate-200 pt-4">
            <p className="text-[8.5px] opacity-50 uppercase leading-none font-bold text-slate-600">
              Secure Hub • Zero-Trust containment enabled
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ConfirmDialog
      open={confirmState.open}
      title={confirmState.title}
      message={confirmState.message}
      destructive={confirmState.destructive}
      onConfirm={() => { confirmState.onConfirm(); setConfirmState(s => ({ ...s, open: false })); }}
      onCancel={() => setConfirmState(s => ({ ...s, open: false }))}
    />
    <div className={`flex h-screen overflow-hidden font-mono ${getThemeClass()}`}>
      
      {customThemeActive && (
        {/* Custom theme CSS vars — values are sanitized hex/px strings from our own color pickers, not user-typed content */}
        <style dangerouslySetInnerHTML={{__html: `
          .custom-theme-bg { background-color: ${customBgColor} !important; color: #1E293B !important; }
          .custom-theme-sidebar { background-color: ${customSidebarColor} !important; color: #F1F5F9 !important; }
          .custom-theme-sidebar button { color: #E2E8F0 !important; }
          .custom-theme-sidebar button:hover { background-color: rgba(255,255,255,0.1) !important; }
        `}} />
      )}
      
      {/* ── Mobile sidebar drawer (phone/tablet) ──────────────────── */}
      <div className={`sidebar-drawer ${mobileSidebarOpen ? 'open' : ''}`} aria-hidden={!mobileSidebarOpen}>
        <div className="sidebar-drawer-overlay" onClick={() => setMobileSidebarOpen(false)} aria-label="Close navigation" />
        <div className="sidebar-panel" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <MobileSidebarContents
            orgName={orgName} orgLogo={orgLogo} orgTagline={orgTagline}
            activeTab={activeTab} mobileNav={mobileNav}
            userRole={userRole} sessionAuthenticated={sessionAuthenticated}
            sessionUser={sessionUser} sandboxMode={sandboxMode}
            driveConnected={driveConnected}
            handleConnectDrive={handleConnectDrive} handleDisconnectDrive={handleDisconnectDrive}
            setKioskModeActive={setKioskModeActive} themeMode={themeMode}
            onClose={() => setMobileSidebarOpen(false)}
          />
        </div>
      </div>

      {/* ── Desktop sidebar (inline, ≥1024px) ───────────────────────── */}
      {/* sidebar-inline class hides on mobile via CSS */}
      <div className={`sidebar-inline ${sidebarCollapsed ? 'w-16' : 'w-72'} border-r ${customThemeActive ? 'custom-theme-sidebar border-slate-705' : (themeMode === 'dark' ? 'border-gray-800 bg-[#161616]' : 'border-slate-300 bg-white')} flex-col pt-6 justify-between shrink-0 transition-all duration-200`}>
        <div className="flex flex-col flex-1">
          {/* Logo Title Section */}
          <div className={`px-4 mb-6 flex items-center ${sidebarCollapsed ? 'flex-col gap-2 justify-center' : 'justify-between'}`}>
            <div className="flex items-center gap-2.5 overflow-hidden">
              {orgLogo ? (
                <img 
                  src={orgLogo} 
                  alt={orgName} 
                  className="w-8 h-8 rounded object-cover shrink-0 border border-slate-350" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-8 h-8 rounded bg-slate-900 text-white dark:bg-white dark:text-black flex items-center justify-center font-serif italic text-base leading-none font-bold shrink-0">
                  Å
                </div>
              )}
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <span className="font-bold tracking-tight text-[11.5px] uppercase italic font-serif leading-tight block truncate text-slate-900 dark:text-white">{orgName}</span>
                  <span className="text-[8px] font-mono uppercase tracking-wider opacity-65 mt-0.5 block truncate leading-none">
                    {orgTagline || "Advocacy Intakes v2.4"}
                  </span>
                </div>
              )}
            </div>
            
            <button 
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1 hover:bg-slate-500/100 dark:hover:bg-zinc-800/80 rounded transition-all shrink-0 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
              title={sidebarCollapsed ? "Expand sidebar (shortcut: [)" : "Retract sidebar (shortcut: [)"} aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <span className="lg:hidden block">
                <Menu size={16} />
              </span>
              <span className="hidden lg:block">
                {sidebarCollapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
              </span>
            </button>
          </div>

          <nav className="px-2 space-y-1" aria-label="Main navigation" role="navigation">
            <button 
              onClick={() => { setActiveTab('neighbors'); setSelectedNeighborId(null); }}
              aria-current={activeTab === 'neighbors' ? 'page' : undefined}
              className={`nav-item ${sidebarCollapsed ? 'justify-center px-0' : ''} ${(activeTab === 'neighbors') ? 'nav-item-active' : ''}`}
              title="Dashboard"
            >
              <Users size={15} />
              {!sidebarCollapsed && (
                <>
                  <span>Dashboard</span>
                  <span className="ml-auto bg-slate-500/20 text-[9.5px] px-2 py-0.5 font-bold font-mono rounded">{neighbors.length}</span>
                </>
              )}
            </button>

            <button 
              onClick={() => { setActiveTab('folderIndex' as any); setSelectedNeighborId(null); }}
              aria-current={(activeTab as any) === 'folderIndex' ? 'page' : undefined}
              className={`nav-item ${sidebarCollapsed ? 'justify-center px-0' : ''} ${((activeTab as any) === 'folderIndex') ? 'nav-item-active' : ''}`}
              title="Designated Folders Index"
            >
              <FolderOpen size={15} />
              {!sidebarCollapsed && <span>Folders Directory Index</span>}
            </button>

            <button 
              onClick={() => { setActiveTab('bookmarks' as any); setSelectedNeighborId(null); }}
              aria-current={(activeTab as any) === 'bookmarks' ? 'page' : undefined}
              className={`nav-item ${sidebarCollapsed ? 'justify-center px-0' : ''} ${((activeTab as any) === 'bookmarks') ? 'nav-item-active' : ''}`}
              title="Source Bookmarks & Caching"
            >
              <Globe size={15} />
              {!sidebarCollapsed && <span>Bookmarks & Sources</span>}
            </button>

            <button 
              onClick={() => { setActiveTab('collaboration' as any); setSelectedNeighborId(null); }}
              aria-current={(activeTab as any) === 'collaboration' ? 'page' : undefined}
              className={`nav-item ${sidebarCollapsed ? 'justify-center px-0' : ''} ${((activeTab as any) === 'collaboration') ? 'nav-item-active' : ''}`}
              title="Collaboration, Teams & Calendar"
            >
              <Users size={15} />
              {!sidebarCollapsed && <span>Collab & Calendar</span>}
            </button>

            <button 
              onClick={() => { setActiveTab('social-services'); setSelectedNeighborId(null); }}
              aria-current={activeTab === 'social-services' ? 'page' : undefined}
              className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center py-3' : 'gap-3 px-4 py-3'} text-xs font-semibold uppercase tracking-wider transition-all border ${activeTab === 'social-services' ? 'bg-slate-950 text-white border-slate-950 dark:bg-white dark:text-black' : 'border-transparent hover:bg-slate-500/15'}`}
              title="Social Services MSW Portal"
            >
              <Heart size={15} className="text-teal-600 fill-current" />
              {!sidebarCollapsed && <span>Social Services MSW</span>}
            </button>

            <button 
              onClick={() => setActiveTab('settings')}
              aria-current={activeTab === 'settings' ? 'page' : undefined}
              className={`nav-item ${sidebarCollapsed ? 'justify-center px-0' : ''} ${(activeTab === 'settings') ? 'nav-item-active' : ''}`}
              title="Settings & Config"
            >
              <SettingsIcon size={15} />
              {!sidebarCollapsed && <span>Settings and Config</span>}
            </button>

            {/* External links footer */}
            {!sidebarCollapsed && (
              <div className="px-4 pt-2 pb-3 border-t border-slate-200/60 mt-1">
                <p className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-1.5">External</p>
                <a
                  href="https://slack.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Slack workspace in new tab"
                  className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-800 transition-colors py-1"
                >
                  <Tv size={12} aria-hidden="true" />
                  <span>Slack workspace ↗</span>
                </a>
              </div>
            )}
          </nav>
        </div>

        {/* 2. SECURITY TIERS MAPPED FROM SHARED GOOGLE DRIVE ROLES */}
        <div className={`p-3 border-t ${themeMode === 'dark' ? 'border-slate-800' : 'border-slate-200'} space-y-3`}>
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <button 
                onClick={() => setKioskModeActive(true)}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded transition-all shadow cursor-pointer text-center flex items-center justify-center"
                title="Launch tablet/laptop kiosk"
              >
                <Tv size={14} />
              </button>
              <div 
                className="p-1 px-1.5 text-center bg-indigo-500/10 rounded border border-indigo-400/20 text-[8px] font-bold uppercase block max-w-full truncate"
                title={`Role: ${userRole.toUpperCase()}`}
              >
                {userRole === "content-manager" ? "CM" : userRole.substring(0, 3).toUpperCase()}
              </div>
            </div>
          ) : (
            <>
              {/* Google Shared Drive connection status summary */}
              <div className="p-3 border border-slate-300/30 rounded bg-slate-200/5 backdrop-blur-sm space-y-2">
                <div className="flex items-center gap-1.5 text-[8.5px] uppercase font-bold">
                  <FolderSync size={12} className={driveConnected ? "text-green-600 animate-spin" : "text-amber-500"} />
                  <span>Google Shared Drive Status</span>
                </div>
                
                {driveConnected ? (
                  <div className="space-y-1 text-left">
                    <p className="text-[9.5px] text-green-600 font-bold flex items-center gap-1">● Synced Case Cloud Folder</p>
                    <button 
                      onClick={handleDisconnectDrive}
                      className="text-[8px] font-bold text-red-500 hover:opacity-100 opacity-70 uppercase tracking-tighter block underline mt-1"
                    >
                      Unpair Workspace Connection
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5 text-left">
                    <p className="text-[9.5px] text-amber-500 font-bold">● Standby Workspace Mode</p>
                    <button 
                      onClick={handleConnectDrive}
                      className="w-full text-center py-1 bg-slate-950 text-white dark:bg-white dark:text-black text-[8px] font-bold uppercase tracking-widest hover:opacity-90 transition-all font-mono rounded-sm"
                    >
                      Link Shared Google Folder
                    </button>
                  </div>
                )}
              </div>

              {/* Google Verified Staff session widget */}
              {sessionAuthenticated ? (
                <div className="p-3 border border-slate-300/30 rounded bg-slate-200/5 backdrop-blur-sm font-mono space-y-2">
                  <div className="flex items-center gap-1.5 text-[8.5px] uppercase font-bold text-slate-800 dark:text-slate-200">
                    <ShieldCheck size={12} className="text-green-600 animate-pulse shrink-0" />
                    <span>Secure Advocate Profile</span>
                  </div>
                  <div className="text-[9.5px]/tight overflow-hidden text-left font-mono">
                    <p className="font-bold truncate text-slate-800 dark:text-zinc-200 capitalize">{sessionUser?.name || "Staff Advocate"}</p>
                    <p className="opacity-60 truncate text-[8px] mt-0.5">{sessionUser?.email}</p>
                    
                    <div className="mt-2 space-y-1.5 border-t border-slate-200/25 pt-1.5 text-[8.5px]">
                      <div className="flex items-center justify-between">
                        <span className="opacity-60 uppercase font-bold tracking-tight text-[7.5px]">Role:</span>
                        <span className="font-bold text-slate-800 dark:text-zinc-200 uppercase">{userRole.replace(/-/g, ' ')}</span>
                      </div>
                      <div className="flex items-center justify-between font-bold">
                        <span className="opacity-60 uppercase font-bold tracking-tight text-[7.5px]">Access Scope:</span>
                        <span className="px-1 py-0.5 bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/10 rounded">
                          {userAccessLevel.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex justify-end pt-1">
                        <button 
                          onClick={handleStaffLogout}
                          className="text-[8px] text-red-500 font-bold hover:underline"
                          title="Sign out of secure hub"
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                sandboxMode && (
                  <div className="p-2.5 border border-amber-500/30 bg-amber-500/5 rounded text-[8.5px] font-mono leading-normal text-amber-700 space-y-1">
                    <p className="font-bold uppercase flex items-center gap-1 text-[8.5px] text-amber-600">🔓 Sandbox simulation</p>
                    <p className="opacity-80 text-[8px]">Whitelists bypass enabled. You may test different advocate roles below.</p>
                    <button 
                      onClick={handleStaffLogin}
                      className="w-full text-center py-0.5 mt-1 bg-amber-600 hover:bg-amber-700 text-white rounded-[1px] font-bold uppercase text-[8px]"
                    >
                      Simulate Google Login
                    </button>
                  </div>
                )
              )}

              {/* Core access controller switch (simulates zero-trust active token checks) */}
              {sandboxMode ? (
                <div className="space-y-2 bg-indigo-500/5 p-2.5 rounded border border-indigo-400/20 font-mono text-left">
                  <div>
                    <span className="text-[8px] font-extrabold uppercase text-indigo-800 dark:text-indigo-400 block mb-1">Live Sandbox Security Role</span>
                    <select 
                      value={userRole} 
                      onChange={(e) => handleRoleChange(e.target.value)}
                      className="w-full bg-white dark:bg-zinc-900 border border-slate-450 font-mono text-[9.5px] max-w-full font-bold uppercase py-1 px-1.5 outline-none cursor-pointer text-slate-850 dark:text-slate-100"
                    >
                      <option value="director">Director</option>
                      <option value="manager">Manager</option>
                      <option value="administrator">Administrator</option>
                      <option value="lawyer">Attorney / lawyer</option>
                      <option value="social-worker-intern">Social Work Intern</option>
                      <option value="social-service-volunteer">Social Work Volunteer</option>
                      <option value="interpreting-translation-volunteer">Translator/Interpreter Volunteer</option>
                      <option value="english-language-volunteer">English Class Volunteer</option>
                      <option value="legal-aid-volunteer">Legal Aid Volunteer</option>
                      <option value="operations-volunteer">Operations/General Volunteer</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  </div>

                  <div>
                    <span className="text-[8px] font-extrabold uppercase text-indigo-800 dark:text-indigo-400 block mb-1">Access Permission Level</span>
                    <select 
                      value={userAccessLevel} 
                      onChange={(e) => setUserAccessLevel(e.target.value)}
                      className="w-full bg-white dark:bg-zinc-900 border border-slate-450 font-mono text-[9.5px] max-w-full font-bold uppercase py-1 px-1.5 outline-none cursor-pointer text-indigo-700 dark:text-indigo-350"
                    >
                      <option value="manager">Manager (Full Access)</option>
                      <option value="content-manager">Content Manager (Write/Modify)</option>
                      <option value="contributor">Contributor (Draft Access)</option>
                      <option value="viewer">Viewer (Read-Only)</option>
                    </select>
                  </div>
                </div>
              ) : (
                !sessionAuthenticated && (
                  <button 
                    onClick={handleStaffLogin}
                    className="w-full text-center py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-bold uppercase tracking-widest transition-all font-mono rounded"
                  >
                    🔒 Authorize Staff Login
                  </button>
                )
              )}

              {/* GLOBAL AI ON/OFF TOGGLE (Prominently visible in Left Sidebar) */}
              {!sidebarCollapsed && (
                <div className="p-2.5 border border-indigo-200 dark:border-zinc-800 bg-indigo-50/15 dark:bg-zinc-950/40 rounded text-left select-none">
                  <div className="flex items-center justify-between text-xs font-mono font-bold">
                    <span className="flex items-center gap-1.5 text-[9.5px] text-indigo-950 dark:text-indigo-300">
                      🤖 Gemini AI Insights
                    </span>
                    <button 
                      type="button"
                      onClick={toggleAI}
                      className={`w-9 h-5 rounded-full p-0.5 transition-all text-xs focus:outline-none cursor-pointer flex items-center ${
                        aiEnabled ? 'bg-indigo-600 justify-end' : 'bg-slate-350 justify-start'
                      }`}
                      title={aiEnabled ? "Disable AI Assist Services" : "Enable AI Assist Services"}
                    >
                      <span className="w-4 h-4 rounded-full bg-white shadow-sm block transition-all" />
                    </button>
                  </div>
                  <p className="text-xs opacity-70 mt-1 leading-normal font-mono uppercase">
                    {aiEnabled ? "★ Server AI assist live & active" : "★ Manual off-grid local safe mode active"}
                  </p>
                </div>
              )}

              {/* Tablet Intake Kiosk mode launcher */}
              <button 
                onClick={() => setKioskModeActive(true)}
                aria-label="Launch tablet kiosk mode"
                className="btn btn-primary w-full"
              >
                <Tv size={12} />
                <span>Launch tablet/laptop kiosk</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 3. WORKING VIEW RACK */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header toolbar */}
        <header className={`border-b ${themeMode === 'dark' ? 'border-zinc-800 bg-zinc-950/80' : 'border-zinc-200 bg-white/80'} shrink-0 backdrop-blur-md z-40`}>
          {/* Top Row: standard responsive flex container */}
          <div className="app-header flex items-center justify-between px-4 sm:px-6 gap-3">
            <div className="flex items-center gap-3">
              {/* Mobile hamburger — hidden on desktop */}
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="mobile-menu-btn items-center justify-center w-10 h-10 rounded-lg border border-[var(--line)] bg-[var(--bg-raised)] text-[var(--ink-muted)] hover:bg-[var(--bg-sunken)] transition-all"
                aria-label="Open navigation menu"
                aria-expanded={mobileSidebarOpen}
              >
                <Menu size={18} aria-hidden="true" />
              </button>
              {/* Status Dot and Label */}
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] sm:text-xs uppercase font-mono tracking-widest opacity-85 font-bold">Secure Cloud Gateway</span>
              </div>

              {/* Clearance Alert Badge (Desktop only, mobile will be stack-expanded) */}
              {(Array.isArray(pendingRequests) ? pendingRequests : []).filter((r: any) => r.status === 'pending').length > 0 && (
                <button 
                  onClick={() => {
                    setActiveTab('settings');
                    setSelectedNeighborId(null);
                  }}
                  className="hidden md:flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white px-2 py-0.5 text-[9px] uppercase font-bold animate-pulse rounded cursor-pointer transition-all leading-none"
                >
                  <span>🔓 {(Array.isArray(pendingRequests) ? pendingRequests : []).filter((r: any) => r.status === 'pending').length} Kiosk Warning</span>
                </button>
              )}
            </div>

            {/* Controls Right Column (Desktop horizontal layout / Mobile toggle & quick add buttons) */}
            <div className="flex items-center gap-2 sm:gap-4">
              
              {/* Desktop view controls */}
              <div className="hidden lg:flex items-center gap-3">
                

                {/* Highly visible Top Panel AI Toggle (Tablet/Desktop views) */}
                <div className="flex items-center gap-2 border border-slate-300 dark:border-zinc-800 bg-slate-50/20 dark:bg-zinc-900/15 px-2.5 py-1 rounded">
                  <span className="text-[9px] uppercase font-mono font-bold text-indigo-950 dark:text-indigo-300 flex items-center gap-1 leading-none">
                    🤖 AI: {aiEnabled ? 'ACTIVE' : 'OFF'}
                  </span>
                  <button 
                    type="button"
                    onClick={toggleAI}
                    className={`w-7 h-4 rounded-full p-0.5 transition-all text-xs focus:outline-none cursor-pointer flex items-center ${
                      aiEnabled ? 'bg-indigo-600 justify-end' : 'bg-slate-350 justify-start'
                    }`}
                    title={aiEnabled ? "Disable Server AI assist" : "Enable Server AI assist"}
                  >
                    <span className="w-3 h-3 rounded-full bg-white shadow-sm block transition-all" />
                  </button>
                </div>

                <button
                  onClick={() => setIsIntegrationsOpen(!isIntegrationsOpen)}
                  className="flex items-center gap-1.5 border border-purple-300 hover:bg-purple-500/10 text-purple-750 dark:text-purple-400 px-3 py-2 text-[10.5px] font-bold uppercase tracking-wider font-mono rounded transition-all cursor-pointer shadow-sm"
                  title="Toggle Connected integration Channels Drawer"
                >
                  <Globe size={11} />
                  <span>Connected Channels</span>
                </button>

                <span className="text-[9.5px] uppercase bg-[#0e24c0] text-white px-2.5 py-1.5 font-mono font-bold border border-slate-300">
                  Role: {userRole.toUpperCase()}
                </span>

                <span className="text-[9.5px] uppercase bg-green-700 text-white px-2.5 py-1.5 font-mono font-bold border border-slate-300">
                  Access: {userAccessLevel.toUpperCase()}
                </span>
              </div>

              {/* Standard +New Intake triggers: Visible everywhere indexingly, styled with touch pad safety */}
              <button 
                onClick={() => {
                  if (userRole === "viewer") return toastError("Viewer status is restricted from entering new cases.");
                  setStaffIntakeStep('services');
                  setSelectedStaffServices([]);
                  setShowIntake(true);
                }}
                disabled={userRole === "viewer"}
                className="flex items-center gap-1 bg-slate-950 text-white dark:bg-white dark:text-black px-3.5 py-2 text-[11px] font-bold hover:opacity-90 transition-all uppercase tracking-wider font-mono rounded shadow-md cursor-pointer shrink-0 disabled:opacity-30"
              >
                <Plus size={13} strokeWidth={2.5} />
                <span><span className="hidden sm:inline">New Neighbor </span>Intake</span>
              </button>

              {/* Mobile controls expand toggle - only visible on smaller than lg screens */}
              <button
                onClick={() => setMobileHeaderControlsOpen(!mobileHeaderControlsOpen)}
                className="lg:hidden p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-950 dark:bg-zinc-900 dark:hover:bg-zinc-850 dark:text-zinc-200 border border-slate-300 dark:border-zinc-800 rounded flex items-center justify-center cursor-pointer transition-all gap-1 text-[11px] font-extrabold font-mono uppercase"
                title="Expand and show controls details"
              >
                <Sliders size={13} />
                <ChevronDown size={11} className={`transition-transform duration-200 ${mobileHeaderControlsOpen ? 'rotate-180' : ''}`} />
              </button>

            </div>
          </div>

          {/* Collapsible Mobile Control Section Panel */}
          {mobileHeaderControlsOpen && (
            <div className="lg:hidden border-t border-[var(--line)] p-4 bg-[var(--bg-sunken)] flex flex-col gap-3 font-mono text-xs animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-extrabold flex items-center gap-1">
                  🌐 Connected Integrations STATUS Check
                </span>
                <button
                  onClick={() => {
                    setMobileHeaderControlsOpen(false);
                    setIsIntegrationsOpen(true);
                  }}
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 text-center bg-white dark:bg-zinc-900 border border-purple-300 hover:bg-purple-500/10 text-purple-750 dark:text-purple-400 py-2.5 px-4 font-bold uppercase tracking-wider text-[10.5px] rounded transition-all cursor-pointer shadow-sm"
                >
                  <Globe size={12} />
                  <span>Channels Drawer</span>
                </button>
              </div>

              <div className="h-px bg-slate-200 dark:bg-zinc-800" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-extrabold">
                  👤 Active Workspace Authority
                </span>
                <div className="flex items-center justify-between bg-white dark:bg-zinc-900 border border-slate-300 px-3.5 py-2 rounded">
                  <span className="text-[10.5px] uppercase font-bold text-slate-800 dark:text-slate-200">
                    Role: <span className="text-indigo-650 dark:text-indigo-400">{userRole.toUpperCase()}</span>
                  </span>
                  {sandboxMode && (
                    <span className="text-[8px] bg-slate-100 text-slate-500 rounded px-1.5 py-0.5 border">Sandbox</span>
                  )}
                </div>
              </div>

              {(Array.isArray(pendingRequests) ? pendingRequests : []).filter((r: any) => r.status === 'pending').length > 0 && (
                <>
                  <div className="h-px bg-slate-200 dark:bg-zinc-800" />
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-amber-600 uppercase tracking-widest font-extrabold animate-pulse">
                      🚨 Kiosk Clearance Alerts
                    </span>
                    <button 
                      onClick={() => {
                        setMobileHeaderControlsOpen(false);
                        setActiveTab('settings');
                        setSelectedNeighborId(null);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white py-2.5 text-xs font-bold uppercase rounded cursor-pointer transition-all shadow-sm"
                    >
                      🔓 Approve Kiosk Clearance Access ({(Array.isArray(pendingRequests) ? pendingRequests : []).filter((r: any) => r.status === 'pending').length})
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </header>

        {/* Dynamic Frame Grid */}
        <main className={`flex-1 overflow-y-auto p-4 sm:p-6 md:p-8`}>
          
          {/* COMPLIANCE PROMOTIONS ALERTS BLOCK (Visible to Directors & Managers) */}
          {(userRole === 'director' || userRole === 'manager' || userAccessLevel === 'manager') && staffUsers.length > 0 && (
            (() => {
              const promoCandidates = staffUsers.filter((u: any) => {
                const normAccess = u.accessLevel || 'contributor';
                const normRole = u.role?.toLowerCase()?.replace(/_/g, '-') || 'general-volunteer';
                const isCandidateRole = [
                  'social-worker-intern',
                  'social-service-volunteer',
                  'interpreting-translation-volunteer',
                  'english-language-volunteer',
                  'legal-aid-volunteer',
                  'operations-volunteer',
                  'general-volunteer'
                ].includes(normRole);
                const signInCount = Array.isArray(u.signIns) ? u.signIns.length : 0;
                return isCandidateRole && normAccess === 'contributor' && signInCount >= 5;
              });

              if (promoCandidates.length === 0) return null;

              return (
                <div className="mb-6 space-y-3 font-mono">
                  {promoCandidates.map((candidate: any) => (
                    <div 
                      key={candidate.email}
                      className="border border-amber-400 bg-amber-500/10 p-4 rounded flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-mono select-none"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5 animate-bounce" />
                        <div>
                          <p className="font-extrabold uppercase text-amber-950 dark:text-amber-200">
                            Compliance Directive: Promote Advocate to Content Manager
                          </p>
                          <p className="opacity-85 mt-0.5 leading-normal">
                            Staff member <span className="font-extrabold text-indigo-900 dark:text-indigo-300 capitalize">{candidate.name || candidate.email}</span> ({candidate.role?.replace(/-/g, ' ')}) has successfully met his/her <span className="font-extrabold text-green-700 dark:text-green-400">{candidate.signIns?.length} unique-day check-ins</span> board threshold. Prompting Managers and Directors to change their access privilege role to **Content Manager**.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleUpdateStaffUser(candidate.email, { accessLevel: 'content-manager' })}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold uppercase text-[9px] tracking-wider rounded border border-amber-300 shadow cursor-pointer transition-all active:scale-95 text-center shrink-0"
                      >
                        Promote to Content Manager
                      </button>
                    </div>
                  ))}
                </div>
              );
            })()
          )}
          
          {/* Main metrics display */}
          {panelConfig.showStats && (
            <div className="mb-8 select-none font-mono">
              {/* Mobile View Toggle & Stat Bubbles Header (only visible on mobile screens) */}
              <div className="md:hidden flex items-center justify-between bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-2.5 rounded mb-4 text-xs font-mono">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Case Metrics</span>
                
                <div className="flex items-center gap-4">
                  {/* Small icons with number bubbles (only shown when collapsed on mobile) */}
                  {mobileStatsCollapsed && (
                    <div className="flex items-center gap-3">
                      {stats.map((stat, idx) => {
                        const iconColors = ['text-emerald-600', 'text-amber-500', 'text-rose-600'];
                        const bubbleColors = ['bg-emerald-600 text-white', 'bg-amber-500 text-white', 'bg-rose-500 text-white'];
                        return (
                          <div key={stat.label} className="relative p-1.5 bg-white dark:bg-zinc-800 rounded-full border border-slate-300 dark:border-zinc-750" title={stat.label}>
                            <stat.icon className={`w-3.5 h-3.5 ${iconColors[idx] || 'text-slate-500'}`} />
                            <span className={`absolute -top-1.5 -right-1.5 min-w-[15px] h-[15px] px-1 text-[8px] font-extrabold flex items-center justify-center rounded-full border border-white scale-90 leading-none ${bubbleColors[idx]}`}>
                              {stat.value}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <button 
                    type="button"
                    onClick={() => setMobileStatsCollapsed(!mobileStatsCollapsed)}
                    className="text-[9px] uppercase font-bold text-indigo-700 hover:text-indigo-850 dark:text-indigo-400 border border-indigo-200 dark:border-zinc-800 px-2 py-1 rounded bg-white dark:bg-zinc-800 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                  >
                    {mobileStatsCollapsed ? "Expand Metrics" : "Collapse to Bubbles"}
                  </button>
                </div>
              </div>

              {/* Stat Cards - Render full vertical stacked cards on mobile when NOT collapsed */}
              <div className={`${mobileStatsCollapsed ? 'hidden md:grid' : 'grid'} grid-cols-1 md:grid-cols-3 gap-6`}>
                {stats.map((stat) => (
                  <div 
                    key={stat.label} 
                    className={`border ${themeMode === 'dark' ? 'border-zinc-850 bg-zinc-900 text-white' : 'border-slate-300 bg-white text-slate-900'} p-6 rounded flex items-center justify-between shadow-sm hover:shadow transition-all`}
                  >
                    <div className="space-y-1.5">
                      <span className="text-[9px] uppercase tracking-wider block opacity-50 font-bold font-mono">{stat.label}</span>
                      <div className="text-3.5xl font-serif italic leading-none">{stat.value}</div>
                    </div>
                    <stat.icon className="w-10 h-10 text-slate-400 opacity-25" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Lawyer Review Core Control Console */}
          {userRole === 'lawyer' && (
            <div className={`border p-6 rounded shadow-sm mb-8 ${themeMode === 'dark' ? 'border-amber-500/30 bg-amber-500/5 text-amber-100' : 'border-amber-300 bg-amber-500/5 text-slate-900'} font-mono space-y-4`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-3 gap-4 border-amber-350/40">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="text-amber-500 animate-pulse shrink-0" size={20} />
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-950 dark:text-amber-300">Active Lawyer Clinical Review Control Box</h3>
                    <p className="text-[9px] opacity-75">Verification queue for pending Shared Drive index folders and neighbor evidence attachments.</p>
                  </div>
                </div>
                <button 
                  onClick={fetchLawyerReviews}
                  disabled={reviewBoxLoading}
                  className="px-3 py-1.5 border border-amber-300/40 bg-white/40 hover:bg-white/60 text-[9px] uppercase font-bold flex items-center gap-1.5 transition-all text-amber-950 dark:text-amber-300 cursor-pointer rounded"
                >
                  <RefreshCw size={11} className={reviewBoxLoading ? "animate-spin" : ""} />
                  <span>{reviewBoxLoading ? 'Rescanning...' : 'Rescan Queues'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                
                {/* 1. Pending Folder Index reviews */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b pb-1.5 border-amber-300/25">
                    <span className="text-[10px] uppercase font-extrabold tracking-tight flex items-center gap-1.5 text-amber-950 dark:text-amber-200">
                      📁 Pending Index Audits ({unreviewedFolderIndices.length})
                    </span>
                  </div>

                  {unreviewedFolderIndices.length === 0 ? (
                    <div className="py-8 text-center text-[10px] opacity-50 italic">
                      ✓ All shared drive case directory indexes verified and completed!
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {(Array.isArray(unreviewedFolderIndices) ? unreviewedFolderIndices : []).map((item: any) => (
                        <div 
                          key={item.intakeId} 
                          className="p-3 border border-amber-300/20 bg-white/40 hover:bg-white/70 rounded flex flex-col justify-between gap-2.5 transition-all text-[10px]"
                        >
                          <div className="space-y-0.5">
                            <span className="font-extrabold text-[11px] block text-amber-950 dark:text-amber-200">{item.fullName}</span>
                            <span className="text-[9px] opacity-75 block font-serif italic text-amber-950 dark:text-amber-200">Origin: {item.countryOfOrigin || 'Venezuela'}</span>
                            <span className="text-[8px] font-mono text-zinc-500 block truncate" title={item.folderPath}>Path: {item.folderPath}</span>
                            {item.isRejectionOrRemoval && item.isRejectionOrRemoval !== "None" && (
                              <span className="text-[8px] font-bold text-red-700 bg-red-100 px-1 py-0.5 rounded uppercase mt-1 inline-block border border-red-200">
                                {item.isRejectionOrRemoval}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center justify-between border-t border-amber-300/10 pt-2">
                            <button 
                              onClick={() => setSelectedNeighborId(item.intakeId)}
                              className="text-[9px] text-zinc-600 hover:text-zinc-950 underline font-bold uppercase transition"
                            >
                              Open File
                            </button>
                            <button 
                              onClick={async () => {
                                try {
                                  const res = await fetch(`/api/folder-index/review/${item.intakeId}`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ reviewedBy: sessionUser?.fullName || 'Lead Staff Lawyer' })
                                  });
                                  if (res.ok) {
                                    fetchLawyerReviews();
                                    fetchIntakesData();
                                  }
                                } catch (err) {
                                  console.error("Error setting index review", err);
                                }
                              }}
                              className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded text-[8.5px] uppercase flex items-center gap-0.5"
                            >
                              <CheckCircle size={10} />
                              Confirm Index
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. Documents needing Review */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b pb-1.5 border-amber-300/25">
                    <span className="text-[10px] uppercase font-extrabold tracking-tight flex items-center gap-1.5 text-amber-950 dark:text-amber-200">
                      📄 Evidence Certifications ({unreviewedDocuments.length})
                    </span>
                  </div>

                  {unreviewedDocuments.length === 0 ? (
                    <div className="py-8 text-center text-[10px] opacity-50 italic">
                      ✓ No document attachments require attorney certification at this time!
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {unreviewedDocuments.map((doc: any) => {
                        const matchedClient = neighbors.find(c => c.id === doc.intakeId);
                        return (
                          <div 
                            key={doc.id} 
                            className="p-3 border border-amber-300/20 bg-white/40 hover:bg-white/70 rounded flex flex-col justify-between gap-2.5 transition-all text-[10px]"
                          >
                            <div className="space-y-0.5">
                              <span className="font-extrabold text-[11px] block text-amber-950 dark:text-amber-200 text-ellipsis overflow-hidden truncate">{doc.name}</span>
                              <span className="text-[9px] opacity-75 block text-amber-950 dark:text-amber-200 font-serif italic">{doc.subjectHeading || 'UNSPECIFIED EVIDENCE'}</span>
                              <span className="text-[9px] block">Neighbor: <strong className="text-amber-950 dark:text-amber-200">{matchedClient ? matchedClient.fullName : `ID: ${doc.intakeId}`}</strong></span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {doc.tags?.map((t: string) => (
                                  <span key={t} className="bg-amber-100 border border-amber-300 text-[8.5px] font-bold text-amber-900 px-1 rounded uppercase font-sans">
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="flex items-center justify-between border-t border-amber-300/10 pt-2">
                              <span className="text-[8.5px] bg-red-100/15 text-rose-700 font-bold uppercase tracking-widest py-0.5 px-1 border border-rose-300/20">Awaiting Cert</span>
                              <button 
                                onClick={async () => {
                                  try {
                                    const res = await fetch(`/api/documents/${doc.id}`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ status: 'processed', role: 'lawyer' })
                                    });
                                    if (res.ok) {
                                      fetchLawyerReviews();
                                    }
                                  } catch (err) {
                                    console.error("Error updating document status", err);
                                  }
                                }}
                                className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-[8.5px] uppercase flex items-center gap-0.5"
                              >
                                <CheckCircle size={10} />
                                Certify Attachment
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* Central Directory Content Grid */}
          <div className={`border ${themeMode === 'dark' ? 'border-zinc-800 bg-[#161616]' : 'border-slate-350 bg-white'} overflow-hidden rounded shadow`}>
            
            {/* Active System Notifications Box */}
            {(() => {
              const activeUserNotifications = (Array.isArray(notifications) ? notifications : []).filter((notif: any) => {
                const isTargetRole = Array.isArray(notif.roles) && notif.roles.includes(userRole);
                const isAlreadyRead = Array.isArray(notif.readBy) && notif.readBy.includes(sessionUser?.email || "anonymous_user");
                return isTargetRole && !isAlreadyRead;
              });

              if (activeUserNotifications.length === 0) return null;

              return (
                <div className="bg-amber-500/10 border-b border-amber-300 px-6 py-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs text-amber-900 font-bold uppercase font-mono">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                    <span>🔔 Active Site Alerts ({activeUserNotifications.length})</span>
                  </div>
                  <div className="space-y-1.5 font-sans">
                    {activeUserNotifications.map((notif: any) => (
                      <div key={notif.id} className="flex items-center justify-between bg-white/80 p-2.5 rounded border border-amber-200 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🛎️</span>
                          <div>
                            <p className="font-semibold text-slate-900">{notif.message}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{new Date(notif.timestamp).toLocaleTimeString()} - on-site alert</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleClearNotification(notif.id)}
                          className="btn btn-ghost btn-sm text-slate-500 hover:text-rose-600"
                        >
                          Dismiss
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Nav category header */}
            <div className="border-b border-[var(--line)] bg-[var(--bg-sunken)] px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3">
              <h2 className="section-title text-base sm:text-lg">
                {selectedNeighborId ? 'Case Record' : 
                 (activeTab as any) === 'folderIndex' ? 'Drive Folders' :
                 (activeTab as any) === 'bookmarks' ? 'Reference Links' :
                 (activeTab as any) === 'collaboration' ? 'Team & Calendar' :
                 activeTab === 'social-services' ? 'Social Services' :
                 activeTab === 'neighbors' ? 'Neighbor Files' : 'Settings'}
              </h2>

              {/* Staff-Level Live Database Undo/Redo Controls */}
              <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1 shadow-sm select-none shrink-0">
                <button
                  type="button"
                  disabled={!undoStatus.canUndo}
                  onClick={handleGlobalUndo}
                  title={`Undo Database Action (Past states in stack: ${undoStatus.undoCount})`}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1.5 transition-all text-slate-800 border cursor-pointer ${
                    undoStatus.canUndo 
                      ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 active:scale-97 hover:border-slate-300' 
                      : 'bg-slate-50/50 text-slate-400 border-transparent cursor-not-allowed opacity-50'
                  }`}
                >
                  <Undo size={13} className="shrink-0 text-indigo-600" />
                  <span>Undo</span>
                  {undoStatus.undoCount > 0 && (
                    <span className="bg-indigo-100 text-indigo-800 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                      {undoStatus.undoCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  disabled={!undoStatus.canRedo}
                  onClick={handleGlobalRedo}
                  title={`Redo Database Action (Redoable states in stack: ${undoStatus.redoCount})`}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1.5 transition-all text-slate-800 border cursor-pointer ${
                    undoStatus.canRedo 
                      ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 active:scale-97 hover:border-slate-300' 
                      : 'bg-slate-50/50 text-slate-400 border-transparent cursor-not-allowed opacity-50'
                  }`}
                >
                  <Redo size={13} className="shrink-0 text-emerald-600" />
                  <span>Redo</span>
                  {undoStatus.redoCount > 0 && (
                    <span className="bg-emerald-100 text-emerald-800 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                      {undoStatus.redoCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {selectedNeighborId ? (
              <NeighborDetails 
                neighborId={selectedNeighborId} 
                userRole={userRole}
                onBack={() => setSelectedNeighborId(null)} 
                onRefreshIntakes={fetchIntakesData}
                openedDocsInSession={openedDocsInSession}
                setOpenedDocsInSession={setOpenedDocsInSession}
                allNeighbors={neighbors}
              />
            ) : (activeTab as any) === 'folderIndex' ? (
              <FolderIndexTab userRole={userRole} openedDocsInSession={openedDocsInSession} />
            ) : (activeTab as any) === 'bookmarks' ? (
              <BookmarksTab />
            ) : (activeTab as any) === 'collaboration' ? (
              <CollaborationHub userRole={userRole} userEmail={sessionUser?.email} />
            ) : activeTab === 'social-services' ? (
              <SocialServicesPanel />
            ) : (activeTab as any) === 'reports' ? (
              <GrantReportPanel userRole={userRole} />
            ) : (activeTab as any) === 'attendance' ? (
              <AttendanceTracker userRole={userRole} />
            ) : activeTab === 'settings' ? (
              /* DUAL COLUMN WORKSPACE AND SIDEBAR PANEL */
              <div className="p-4 sm:p-8 flex flex-col xl:flex-row gap-8 items-start select-none w-full">
                
                {/* LEFT MAIN ADMINISTRATIVE COLUMN */}
                <div className="flex-1 w-full space-y-12 min-w-0">


                {/* ── App Updates ──────────────────────────────────────────────── */}
                <UpdateManager userRole={userRole} />

                {/* ── First-run setup banner ─────────────────────────────────────── */}
              {!orgName && (
                <div className="card border-amber-400 border-2 bg-amber-50/30 flex gap-3 animate-fade-in mb-4">
                  <span className="text-xl shrink-0" aria-hidden="true">👋</span>
                  <div>
                    <p className="font-bold text-sm text-amber-800">Welcome! Set up your organization first.</p>
                    <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
                      Enter your organization's name, tagline, and logo below. This app is designed for any 
                      immigration legal aid or social services center — customize it to make it yours.
                    </p>
                  </div>
                </div>
              )}

              {/* ── Google Drive Access Explainer ──────────────────────────────── */}
                <div className="border border-slate-200 rounded-xl overflow-hidden mb-8">
                  <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center gap-3">
                    <FolderOpen size={16} className="text-indigo-600 shrink-0" aria-hidden="true" />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Google Drive file access</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Two independent access paths — both work simultaneously</p>
                    </div>
                  </div>
                  <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 bg-white">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0" aria-hidden="true">1</span>
                        <h4 className="text-sm font-bold text-slate-800">Through this app</h4>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed pl-8">
                        Click <strong>"Open in Drive"</strong> on any case record to open the neighbor's assigned folder directly in Google Drive. You need both an app role (staff roster) and Drive folder membership.
                      </p>
                      <p className="text-xs text-slate-400 pl-8 italic">
                        This app's authentication middleware only protects the API. It has no control over what Google Drive itself permits.
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0" aria-hidden="true">2</span>
                        <h4 className="text-sm font-bold text-slate-800">Directly through Google Drive</h4>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed pl-8">
                        Anyone with Shared Drive membership can open, view, edit, or download files at <strong>drive.google.com</strong> at any time — no login to this app required. Drive permissions are managed separately under the Shared Drive's <em>Manage members</em> settings.
                      </p>
                      <a
                        href="https://drive.google.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open Google Drive in new tab"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 pl-8 underline"
                      >
                        <ExternalLink size={11} aria-hidden="true" />
                        Open Google Drive
                      </a>
                    </div>
                  </div>
                  <div className="px-5 py-3 bg-amber-50 border-t border-amber-200 flex items-start gap-2">
                    <AlertCircle size={13} className="text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-xs text-amber-800 leading-snug">
                      <strong>Granting file access to a volunteer:</strong> add them to the Shared Drive in Google Drive (<em>not</em> just the staff roster here). The staff roster controls their app role; Drive membership controls which files they can open.
                    </p>
                  </div>
                </div>

                {/* ── Kiosk service card manager ──────────────────────────── */}
                <KioskCardManager userRole={userRole} />

                {/* Organization settings panel */}
                <div className="border border-slate-350 bg-white p-6 rounded space-y-6 text-slate-800 dark:bg-zinc-900 dark:text-white font-mono">
                  <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
                    <Type size={16} className="text-indigo-700" />
                    <div>
                      <h4 className="text-xs uppercase font-extrabold text-indigo-900">Organization Profile & Branding</h4>
                      <p className="text-[9px] opacity-60 mt-0.5">Customize your sanctuary's branding, default blurred logos, and taglines displayed across the kiosk and staff dashboards.</p>
                    </div>
                  </div>

                  {userRole !== "manager" && userRole !== "director" && userRole !== "lawyer" && (
                    <div className="p-3 bg-amber-50 border border-amber-250 text-amber-900 text-[10px] rounded flex items-center gap-2">
                      <AlertCircle size={14} className="shrink-0" />
                      <span>Viewing Mode: You are logged in as <strong className="uppercase">{userRole}</strong>. Only managers and director advocates can edit organization profiles.</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-6">
                    <div className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-zinc-800 rounded border border-slate-300/50">
                      <span className="text-[8.5px] uppercase tracking-wider font-extrabold opacity-40 block mb-3">Live Logo Preview</span>
                      <img 
                        src={orgLogo} 
                        alt="Logo preview" 
                        className="w-24 h-24 rounded object-cover shadow-md border-2 border-slate-300 mb-2" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = "";
                        }}
                      />
                      <span className="text-[8px] opacity-60 italic text-center text-slate-500">Blurred logo is defaulted for privacy and soft sanctuary accents.</span>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-[9px] uppercase font-bold mb-1 opacity-70">Organization Name</label>
                        <input 
                          type="text" 
                          value={orgName} 
                          onChange={(e) => setOrgName(e.target.value)}
                          disabled={userRole !== "manager" && userRole !== "director" && userRole !== "lawyer"}
                          className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-300 px-3 py-2 text-xs font-mono outline-none disabled:opacity-50"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold mb-1 opacity-70">Organization Logo Image URL & File Upload</label>
                        <div className="space-y-2">
                          <input 
                            type="text" 
                            value={orgLogo} 
                            onChange={(e) => setOrgLogo(e.target.value)}
                            disabled={userRole !== "manager" && userRole !== "director" && userRole !== "lawyer"}
                            placeholder="Image URL starting with http:// or https://"
                            className="w-full bg-slate-50 dark:bg-zinc-805 border border-slate-300 px-3 py-2 text-xs font-mono outline-none disabled:opacity-50"
                          />
                          <div className="flex items-center gap-2 pt-0.5">
                            <label className="text-[8px] font-bold uppercase bg-slate-100 hover:bg-slate-200 border border-slate-300 px-2 py-1 rounded cursor-pointer select-none">
                              Upload Logo File
                              <input 
                                type="file" 
                                accept="image/*"
                                className="hidden"
                                disabled={userRole !== "manager" && userRole !== "director" && userRole !== "lawyer"}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = (event) => {
                                      if (event.target?.result) {
                                        setOrgLogo(event.target.result as string);
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </label>
                            <span className="text-[8px] opacity-65 font-mono">Accepts images (PNG, JPG, SVG)</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <span className="text-[8.5px] uppercase opacity-55 font-bold mr-1 self-center">Preset Logos:</span>
                            {[
                              { label: "Classic Warm Blur", url: "" },
                              { label: "Cool Oceanic Blur", url: "https://picsum.photos/seed/ocean/120/120?blur=10" },
                              { label: "Emerald Sanctuary Blur", url: "https://picsum.photos/seed/sanctuary/120/120?blur=7" },
                              { label: "Abstract Lavender", url: "https://picsum.photos/seed/lavender/120/120?blur=6" }
                            ].map(preset => (
                              <button
                                type="button"
                                key={preset.label}
                                onClick={() => setOrgLogo(preset.url)}
                                disabled={userRole !== "manager" && userRole !== "director" && userRole !== "lawyer"}
                                className="text-[8px] font-bold px-2 py-0.5 border border-slate-300/60 rounded bg-slate-50 hover:bg-slate-200 dark:bg-zinc-800 hover:opacity-100 opacity-80 cursor-pointer disabled:opacity-40"
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-[9px] uppercase font-bold mb-1 opacity-70">Program Director / Shared Drive Manager Email</label>
                          <input 
                            type="email" 
                            value={directorEmail} 
                            onChange={(e) => setDirectorEmail(e.target.value)}
                            disabled={userRole !== "manager" && userRole !== "director" && userRole !== "lawyer"}
                            placeholder="e.g. director-email@example.com"
                            className="font-semibold text-xs font-mono w-full bg-slate-50 dark:bg-zinc-855 border border-slate-350 outline-none outline-offset-0 focus:border-indigo-500 px-3 py-2 outline-none disabled:opacity-50 text-indigo-700 dark:text-indigo-400"
                          />
                          <p className="text-[8px] opacity-65 mt-1 font-mono">The specified email will inherit the "Director" role and will receive full supervisor privileges.</p>
                        </div>

                        {/* Configurable Default Folders settings */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-200 pt-4">
                          <div>
                            <label className="block text-[9px] uppercase font-bold mb-1 opacity-70 text-indigo-900">Default Path: Neighbors</label>
                            <input 
                              type="text" 
                              required
                              value={defaultNeighborFolderId} 
                              onChange={(e) => setDefaultNeighborFolderId(e.target.value)}
                              disabled={userRole !== "manager" && userRole !== "director" && userRole !== "lawyer"}
                              placeholder="root-legal-aid-drive/neighbors"
                              className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-300 px-3 py-2 text-xs font-mono outline-none disabled:opacity-50"
                            />
                            <span className="text-[7.5px] text-zinc-400 block mt-0.5">Where case folders reside</span>
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold mb-1 opacity-70 text-indigo-900">Default Path: Templates</label>
                            <input 
                              type="text" 
                              required
                              value={defaultTemplatesFolderId} 
                              onChange={(e) => setDefaultTemplatesFolderId(e.target.value)}
                              disabled={userRole !== "manager" && userRole !== "director" && userRole !== "lawyer"}
                              placeholder="root-legal-aid-drive/templates"
                              className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-300 px-3 py-2 text-xs font-mono outline-none disabled:opacity-50"
                            />
                            <span className="text-[7.5px] text-zinc-400 block mt-0.5">Where Forms documents live</span>
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold mb-1 opacity-70 text-indigo-900">Default Path: Instructions</label>
                            <input 
                              type="text" 
                              required
                              value={defaultInstructionsFolderId} 
                              onChange={(e) => setDefaultInstructionsFolderId(e.target.value)}
                              disabled={userRole !== "manager" && userRole !== "director" && userRole !== "lawyer"}
                              placeholder="root-legal-aid-drive/instructions"
                              className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-300 px-3 py-2 text-xs font-mono outline-none disabled:opacity-50"
                            />
                            <span className="text-[7.5px] text-zinc-400 block mt-0.5">Where instructional assets reside</span>
                          </div>
                        </div>

                        {(userRole === "manager" || userRole === "director" || userRole === "lawyer") && (
                          <div className="pt-2">
                            <button 
                              type="button"
                              onClick={saveOrgSettings}
                              disabled={orgSaving}
                              className="px-5 py-2 bg-indigo-650 hover:bg-indigo-700 text-white text-[10px] uppercase font-bold tracking-wider rounded transition-all cursor-pointer shadow-sm"
                            >
                              {orgSaving ? "Updating Directory Configurations..." : "Save Configurations & Directory Default Paths"}
                            </button>
                            {orgStatusMessage && (
                              <span className="ml-3 text-[9px] text-green-600 font-bold">{orgStatusMessage}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Slack notification integrations panel */}
                <div className="border border-slate-350 bg-white p-6 rounded space-y-6 text-slate-800 dark:bg-zinc-900 dark:text-white font-mono">
                  <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
                    <Bell size={16} className="text-red-500 text-indigo-700" />
                    <div>
                      <h4 className="text-xs uppercase font-extrabold text-indigo-900">Incident Dispatch Channel (Slack integration)</h4>
                      <p className="text-[9px] opacity-60 mt-0.5">Publish alerts to connected Slack workspace on any neighbor registrations, checklist accomplishments, or task updates.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[9px] uppercase font-bold mb-1 opacity-70">Incoming Slack Webhook Endpoint URL</label>
                        <input 
                          type="text" 
                          value={slackWebhookUrl} 
                          onChange={(e) => setSlackWebhookUrl(e.target.value)}
                          placeholder="https://hooks.slack.com/services/T0000/B0000/XXXXXX"
                          className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-300 px-3 py-2 text-xs font-mono outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-4 text-xs font-bold">
                        <label className="flex items-center gap-2 cursor-pointer uppercase select-none">
                          <input 
                            type="checkbox" 
                            checked={slackNotificationsOn}
                            onChange={(e) => setSlackNotificationsOn(e.target.checked)}
                            className="w-4 h-4 accent-indigo-600"
                          />
                          <span>Enable Broadcaster Notifications</span>
                        </label>
                      </div>

                      <div className="flex gap-4">
                        <button 
                          onClick={saveSlackConfig}
                          disabled={slackSaving}
                          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] uppercase font-bold tracking-wider disabled:opacity-40 rounded"
                        >
                          {slackSaving ? 'Saving Configurations...' : 'Register Slack Credentials'}
                        </button>
                        <button 
                          type="button"
                          onClick={dispatchTestSlackMessage}
                          className="px-5 py-2 border border-[#ccc] text-slate-800 text-[10px] uppercase font-bold tracking-wider hover:bg-slate-50 rounded"
                        >
                          Send Test broadcast Alert
                        </button>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-zinc-800 rounded border border-slate-300/50 flex flex-col justify-between">
                      <div>
                        <span className="text-[8.5px] uppercase tracking-wider font-extrabold opacity-40 block mb-2">Live Webhook Pipe Status</span>
                        {slackStatusMessage ? (
                          <div className="p-3 bg-indigo-50 border border-indigo-200 text-indigo-950 text-[10px] rounded leading-normal">
                            {slackStatusMessage}
                          </div>
                        ) : (
                          <p className="text-[10px] text-zinc-400 italic">
                            Awaiting broadcaster trigger commands... Configure incoming webhook URLs to start routing incidents.
                          </p>
                        )}
                      </div>
                      
                      <div className="text-[8px] opacity-60 flex items-center gap-1 mt-4">
                        <ShieldCheck size={11} className="text-green-600" />
                        <span>Security Handshake Encryption Mapped</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Zero-Leak Reader Access Requests queue */}
                <div className="border border-slate-350 bg-white p-6 rounded space-y-4 text-slate-800 dark:bg-zinc-900 dark:text-white font-mono">
                  <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
                    <ShieldCheck size={16} className="text-emerald-600 animate-pulse" />
                    <div>
                      <h4 className="text-xs uppercase font-extrabold text-[#1e1b4b] dark:text-[#a5b4fc]">Zero-Leak Reader Live Approvals Queue</h4>
                      <p className="text-[9px] opacity-60 mt-0.5">Approve or decline temporary lookup credentials requested from the front desk tablet or laptop kiosk.</p>
                    </div>
                  </div>

                  {(Array.isArray(pendingRequests) ? pendingRequests : []).filter((r: any) => r.status === 'pending').length === 0 ? (
                    <p className="text-[10px] text-zinc-400 italic p-3 text-center">
                      ✓ No pending kiosk clearance requests. Secure containment isolation is healthy.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {pendingRequests
                        .filter(r => r.status === 'pending')
                        .map((req: any) => {
                          const clientRef = neighbors.find(c => c.id === req.neighborId);
                          return (
                            <div key={req.id} className="p-3 bg-slate-50 dark:bg-zinc-800 rounded border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                              <div>
                                <p className="font-bold uppercase text-slate-900 dark:text-gray-100">
                                  Neighbor: {clientRef ? clientRef.fullName : "Unknown (" + req.neighborId + ")"}
                                </p>
                                <p className="text-[9.5px] opacity-70 mt-1">
                                  Requested to: <strong>{req.volunteerName}</strong> • Sent: {new Date(req.timestamp).toLocaleTimeString()}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleApproveAccessRequest(req.id)}
                                  className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white font-bold text-[9px] uppercase rounded tracking-wider transition-all cursor-pointer shadow-sm"
                                >
                                  ✔ Grant Access
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDenyAccessRequest(req.id)}
                                  className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white font-bold text-[9px] uppercase rounded tracking-wider transition-all cursor-pointer shadow-sm"
                                >
                                  ✘ Deny Access
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                {/* Google OAuth Authorized Staff Whitelist Roster (Managers/Directors/Lawyers only) */}
                {(userRole === 'manager' || userRole === 'director' || userRole === 'lawyer') && (
                  <div className="border border-slate-350 bg-white p-6 rounded space-y-6 text-slate-800 dark:bg-zinc-900 dark:text-white font-mono">
                    <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
                      <UserCheck size={16} className="text-indigo-700 font-bold" />
                      <div>
                        <h4 className="text-xs uppercase font-extrabold text-[#111827] dark:text-[#f3f4f6]">Google OAuth Authorized Staff & Advocate Roster</h4>
                        <p className="text-[9px] opacity-60 mt-0.5">Control which active Google email accounts are permitted to authenticate and access the supervisor dashboard options.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6">
                      {/* Whitelist Addition Form */}
                      <form onSubmit={handleAddStaffUser} className="space-y-4 text-xs bg-slate-50 dark:bg-zinc-800 p-4 rounded border border-slate-300/50">
                        <span className="text-[9px] uppercase tracking-wider font-extrabold opacity-75 block mb-2 border-b border-slate-200 pb-1">➕ Authorize New Member</span>
                        
                        <div className="space-y-3 font-sans">
                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 dark:text-gray-300 mb-1">Google Email Address *</label>
                            <input
                              type="email"
                              required
                              value={newStaffEmail}
                              onChange={(e) => setNewStaffEmail(e.target.value)}
                              placeholder="volunteer@gmail.com"
                              className="w-full bg-white dark:bg-zinc-900 border border-slate-400 px-3 py-1.5 text-xs font-mono outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 dark:text-gray-300 mb-1">Full Preferred Name</label>
                            <input
                              type="text"
                              value={newStaffName}
                              onChange={(e) => setNewStaffName(e.target.value)}
                              placeholder="Maria Santos"
                              className="w-full bg-white dark:bg-zinc-900 border border-slate-400 px-3 py-1.5 text-xs font-mono outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 dark:text-gray-300 mb-1">Human Board Role Type *</label>
                            <select
                              value={newStaffRole}
                              onChange={(e) => setNewStaffRole(e.target.value)}
                              className="w-full bg-white dark:bg-zinc-900 border border-slate-400 px-3 py-1.5 text-xs font-mono outline-none uppercase font-bold cursor-pointer"
                            >
                              <optgroup label="Managers & Admins (Default Access: Manager)">
                                <option value="director">Director</option>
                                <option value="manager">Manager</option>
                                <option value="administrator">Administrator</option>
                                <option value="attorney-lawyer">Attorney / Lawyer</option>
                              </optgroup>
                              <optgroup label="Case Workers & Interns (Default Access: Contributor)">
                                <option value="social-worker-intern">Social Work Intern</option>
                                <option value="social-service-volunteer">Social Work Volunteer</option>
                                <option value="interpreting-translation-volunteer">Translator / Interpreter Volunteer</option>
                                <option value="english-language-volunteer">English Class Volunteer</option>
                                <option value="legal-aid-volunteer">Legal Aid Volunteer</option>
                                <option value="operations-volunteer">Operations/General Volunteer</option>
                              </optgroup>
                              <optgroup label="Guest Auditors (Default Access: Viewer)">
                                <option value="viewer">Viewer (Read-Only Auditor)</option>
                              </optgroup>
                            </select>
                          </div>
                        </div>

                        {staffStatusMsg && (
                          <p className="text-[9px] text-indigo-700 bg-indigo-50 p-2 border border-indigo-200 font-bold uppercase rounded font-mono">
                            {staffStatusMsg}
                          </p>
                        )}

                        <button
                          type="submit"
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] uppercase tracking-wider rounded transition-all cursor-pointer font-mono"
                        >
                          Whitelist Account Credentials
                        </button>
                      </form>

                      {/* Current Roster Whitelist Table */}
                      <div className="space-y-3">
                        <span className="text-[9px] uppercase tracking-wider font-extrabold opacity-75 block border-b border-slate-200 pb-1 font-mono">📋 Whitelisted Staff List ({staffUsers.length})</span>
                        
                        <div className="border border-slate-200 rounded overflow-hidden divide-y divide-slate-200 max-h-[350px] overflow-y-auto">
                          {staffUsers.length === 0 ? (
                            <p className="text-[10px] text-zinc-400 italic p-4 text-center">No additional staff registered yet. Default administrators retain clearance.</p>
                          ) : (
                            staffUsers.map((item: any, idx: number) => {
                              const signInCount = Array.isArray(item.signIns) ? item.signIns.length : 0;
                              const normAccess = item.accessLevel || 'contributor';
                              const meetsThreshold = signInCount >= 5 && normAccess === 'contributor';
                              
                              return (
                                <div key={item.email || idx} className="p-3 bg-slate-50 dark:bg-zinc-850 hover:bg-slate-100/50 flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono gap-3 border-b border-slate-200 last:border-0">
                                  <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-bold text-slate-900 dark:text-zinc-100 capitalize truncate">{item.name || "Unnamed Advocate"}</span>
                                      <span className="text-[7.5px] px-1.5 py-0.5 bg-indigo-150 text-indigo-850 dark:bg-indigo-950 dark:text-indigo-400 rounded uppercase font-bold tracking-tighter shrink-0" title="Board Human Role">
                                        Role: {item.role?.replace(/-/g, ' ')}
                                      </span>
                                      <span className="text-[7.5px] px-1.5 py-0.5 bg-green-150 text-green-850 dark:bg-green-950 dark:text-green-400 rounded uppercase font-bold tracking-tighter shrink-0" title="Core Security Access Level">
                                        Access: {normAccess}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[8px] opacity-75">
                                      <span>✉ {item.email}</span>
                                      <span>•</span>
                                      <span className="font-bold text-amber-700 dark:text-amber-400">🕒 {signInCount} Check-ins</span>
                                    </div>
                                  </div>
                                  
                                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    {/* Incrementor helper */}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const curDays = Array.isArray(item.signIns) ? [...item.signIns] : [];
                                        const nextDayNum = curDays.length + 1;
                                        curDays.push(`2026-06-0${nextDayNum}`);
                                        handleUpdateStaffUser(item.email, { signIns: curDays });
                                      }}
                                      className="text-[8px] font-bold bg-white dark:bg-zinc-800 border border-slate-350 px-2.5 py-1 text-slate-700 hover:bg-slate-100 dark:text-slate-300 rounded shrink-0 transition-all active:scale-95 cursor-pointer"
                                      title="+1 Simulator Check-In Unique Day"
                                    >
                                      +1 Checkin Check
                                    </button>

                                    {/* Promote Button if meets conditions */}
                                    {meetsThreshold && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateStaffUser(item.email, { accessLevel: 'content-manager' })}
                                        className="text-[8px] font-extrabold bg-amber-500 hover:bg-amber-600 border border-amber-300 px-2.5 py-1 text-amber-950 rounded shrink-0 transition-all active:scale-95 cursor-pointer animate-pulse"
                                        title="Promote to Content Manager"
                                      >
                                        🎯 Promote
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => handleRemoveStaffUser(item.email)}
                                      className="text-[9px] font-bold text-red-600 hover:text-red-700 uppercase tracking-tighter shrink-0 px-2 py-1 hover:bg-red-50 rounded transition-all cursor-pointer"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 1. Intake Form dynamic Fields Customizer (Managers/Content Managers) */}
                {(userRole === 'manager' || userRole === 'director' || userRole === 'lawyer' || userRole === 'content-manager') && (
                  <div id="intake-schema-customizer" className="border border-slate-350 bg-white p-6 rounded space-y-6 text-slate-800 dark:bg-zinc-900 dark:text-white font-mono">
                    <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
                      <Sliders size={16} className="text-indigo-700 font-bold" />
                      <div>
                        <h4 className="text-xs uppercase font-extrabold text-[#111827] dark:text-[#f3f4f6]">Custom Intake Fields Schema Builder</h4>
                        <p className="text-[9px] opacity-60 mt-0.5">Edit, add, or configure the columns and types of questions requested on the neighbor self-registration form.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Editor Form Columns */}
                      <div className="bg-slate-50 dark:bg-zinc-805 p-4 rounded border border-slate-300/60 space-y-4 text-xs">
                        <h5 className="font-extrabold text-[10px] uppercase tracking-wide text-indigo-950 border-b border-slate-200 pb-1 flex items-center gap-1">
                          <span>{editingFieldIdx !== null ? "✏️ Edit Form Field" : "➕ Add Custom Input Field"}</span>
                        </h5>

                        <div className="space-y-3 font-sans">
                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1">Unique Field key ID *</label>
                            <input
                              type="text"
                              required
                              value={newFieldId}
                              onChange={(e) => setNewFieldId(e.target.value)}
                              disabled={editingFieldIdx !== null}
                              placeholder="e.g. whatsapp, asylumTimeline"
                              className="w-full bg-white border border-slate-300 px-2.5 py-1.5 text-xs font-mono outline-none rounded"
                            />
                            {editingFieldIdx !== null && (
                              <p className="text-[8px] text-zinc-400 mt-1">Field ID cannot be changed once established.</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1">Form Step Placement *</label>
                            <select
                              value={newFieldStep}
                              onChange={(e) => setNewFieldStep(Number(e.target.value))}
                              className="w-full bg-white border border-slate-300 px-2.5 py-1.5 text-xs outline-none rounded font-bold uppercase cursor-pointer"
                            >
                              <option value="1">Step 1: Personal Details & Contact</option>
                              <option value="2">Step 2: Demographics & Entry Times</option>
                              <option value="3">Step 3: Asylum Categories & Reliefs</option>
                              <option value="4">Step 4: Consents & Consolidators</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1">Question Label Text *</label>
                            <textarea
                              rows={2}
                              value={newFieldLabel}
                              onChange={(e) => setNewFieldLabel(e.target.value)}
                              placeholder="e.g. Do you need legal assistance? If so, what is the issue?"
                              className="w-full bg-white border border-slate-300 px-2.5 py-1.5 text-xs outline-none rounded font-sans"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1">Question Input Type *</label>
                              <select
                                value={newFieldType}
                                onChange={(e) => setNewFieldType(e.target.value)}
                                className="w-full bg-white border border-slate-300 px-2.5 py-1.5 text-xs outline-none rounded font-bold uppercase cursor-pointer"
                              >
                                <option value="short_answer">Short Text Answer</option>
                                <option value="long_answer">Long Text Paragraph</option>
                                <option value="phone">Cell Phone Number</option>
                                <option value="date">Date picker</option>
                                <option value="email">Email address</option>
                                <option value="dropdown">Dropdown Options</option>
                                <option value="checkboxes">Multi Checkboxes</option>
                              </select>
                            </div>

                            <div className="flex flex-col justify-end">
                              <label className="flex items-center gap-2 select-none cursor-pointer uppercase font-bold text-[8.5px] pb-2 text-slate-700">
                                <input
                                  type="checkbox"
                                  checked={newFieldRequired}
                                  onChange={(e) => setNewFieldRequired(e.target.checked)}
                                  className="w-4 h-4 accent-indigo-600 cursor-pointer"
                                />
                                <span>Required Field</span>
                              </label>
                            </div>
                          </div>

                          {/* Extra options list for checkboxes or dropdown */}
                          {(newFieldType === 'dropdown' || newFieldType === 'checkboxes') && (
                            <div>
                              <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1">Choice Options (comma separated) *</label>
                              <input
                                type="text"
                                value={newFieldOptions}
                                onChange={(e) => setNewFieldOptions(e.target.value)}
                                placeholder="Yes, No, Unsure, Not Applicable"
                                className="w-full bg-white border border-slate-300 px-2.5 py-1.5 text-xs font-mono outline-none rounded"
                              />
                            </div>
                          )}

                          <div className="pt-2 flex gap-2">
                            <button
                              type="button"
                              onClick={handleSaveIntakeField}
                              disabled={fieldsSaving}
                              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] uppercase rounded transition-all cursor-pointer shadow-sm text-center"
                            >
                              {editingFieldIdx !== null ? "Save Column Changes" : "Create Data Column"}
                            </button>
                            {editingFieldIdx !== null && (
                              <button
                                type="button"
                                onClick={() => {
                                  setNewFieldId("");
                                  setNewFieldLabel("");
                                  setNewFieldStep(1);
                                  setNewFieldType("short_answer");
                                  setNewFieldRequired(false);
                                  setNewFieldOptions("");
                                  setEditingFieldIdx(null);
                                }}
                                className="px-3 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-[9px] uppercase rounded text-center cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Display Table Columns */}
                      <div className="lg:col-span-2 space-y-4 font-sans">
                        <span className="text-[8.5px] uppercase tracking-wider font-extrabold opacity-40 block font-mono">Currently configured columns on Self-Registration Form ({intakeFields.length})</span>
                        
                        <div className="border border-slate-200 rounded overflow-hidden divide-y divide-zinc-100 max-h-96 overflow-y-auto bg-slate-50/20">
                          {intakeFields.map((field, idx) => (
                            <div key={field.id} className="p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all flex items-start justify-between gap-4 text-xs font-sans">
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[8.5px] font-bold font-mono text-indigo-900 border border-indigo-200 bg-indigo-50/30 rounded px-1.5 dark:bg-zinc-800 dark:text-zinc-200">ID: {field.id}</span>
                                  <span className="text-[8.5px] font-bold uppercase tracking-wider bg-zinc-200 text-zinc-800 dark:bg-zinc-750 dark:text-zinc-300 px-1 py-0.5 rounded leading-none">Step {field.step}</span>
                                  <span className="text-[8.5px] font-bold uppercase tracking-wider bg-orange-150 text-orange-950 px-1 py-0.5 rounded leading-none">{field.type.replace('_',' ')}</span>
                                  {field.required && <span className="text-[8px] bg-red-100 text-red-700 px-1 rounded uppercase font-bold">Required</span>}
                                </div>
                                <p className="font-semibold text-zinc-900 dark:text-gray-155 leading-snug">{field.label}</p>
                                {field.options && (
                                  <p className="text-[9px] text-indigo-900 dark:text-indigo-200 font-mono font-bold">Options: {field.options.join(" | ")}</p>
                                )}
                              </div>

                              <div className="flex items-center gap-1 shrink-0 font-mono">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setNewFieldId(field.id);
                                    setNewFieldLabel(field.label);
                                    setNewFieldStep(field.step);
                                    setNewFieldType(field.type);
                                    setNewFieldRequired(!!field.required);
                                    setNewFieldOptions(field.options ? field.options.join(", ") : "");
                                    setEditingFieldIdx(idx);
                                  }}
                                  className="p-1 px-2 border border-indigo-200 text-indigo-700 hover:bg-indigo-50 rounded text-[9px] uppercase font-bold cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveIntakeField(idx)}
                                  className="p-1 px-2 border border-red-200 text-red-600 hover:bg-red-50 rounded text-[9px] uppercase font-bold cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Original Templates Google Drive Bank Settings (Managers/Directors) */}
                {(userRole === 'manager' || userRole === 'director' || userRole === 'lawyer') && (
                  <div id="master-templates-linker" className="border border-slate-350 bg-white p-6 rounded space-y-6 text-slate-800 dark:bg-zinc-900 dark:text-white font-mono">
                    <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
                      <FolderSync size={16} className="text-emerald-700 font-bold" />
                      <div>
                        <h4 className="text-xs uppercase font-extrabold text-emerald-950 dark:text-emerald-300">Original Case Templates & Google Drive Linker</h4>
                        <p className="text-[9px] opacity-60 mt-0.5">Define master templates shown to advocates inside neighbors' folders. Optionally link templates to persistent files in Google Drive for live document drafting sync.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Original Template Creation/Editing form */}
                      <div className="bg-slate-50 dark:bg-zinc-805 p-4 rounded border border-slate-300/60 space-y-4 text-xs font-sans">
                        <h5 className="font-extrabold text-[10px] uppercase tracking-wide text-emerald-900 dark:text-emerald-200 border-b border-slate-250 pb-1">
                          {newTemplateId ? "✏️ Edit Template Original" : "➕ Register Global Form Template"}
                        </h5>

                        <div className="space-y-3 font-sans">
                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1">Template Name (Display Label) *</label>
                            <input
                              type="text"
                              required
                              value={newTemplateName}
                              onChange={(e) => setNewTemplateName(e.target.value)}
                              placeholder="e.g. Form I-589 Asylum Statement"
                              className="w-full bg-white border border-slate-300 px-2.5 py-1.5 text-xs outline-none rounded"
                            />
                          </div>

                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1">Category Group *</label>
                            <input
                              type="text"
                              required
                              value={newTemplateCategory}
                              onChange={(e) => setNewTemplateCategory(e.target.value)}
                              placeholder="e.g. Asylum Application"
                              className="w-full bg-white border border-slate-300 px-2.5 py-1.5 text-xs outline-none rounded"
                            />
                          </div>

                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1">Instruction Folder / Alert Guidance</label>
                            <input
                              type="text"
                              value={newTemplateInstruction}
                              onChange={(e) => setNewTemplateInstruction(e.target.value)}
                              placeholder="e.g. High Alert: File immediately if Check-In is at Federal Plaza."
                              className="w-full bg-white border border-slate-300 px-2.5 py-1.5 text-xs outline-none rounded"
                            />
                          </div>

                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1 font-mono">Google Drive File ID (Optional - For Linking)</label>
                            <input
                              type="text"
                              value={newTemplateDriveId}
                              onChange={(e) => setNewTemplateDriveId(e.target.value)}
                              placeholder="e.g. 1vAbC123_xyz987"
                              className="w-full bg-white border border-slate-300 px-2.5 py-1.5 text-xs font-mono outline-none rounded"
                            />
                            <p className="text-[7.5px] text-slate-500 mt-1 font-sans">If linked, copies spawned in neighbors' folders can fetch live updates from Google Drive.</p>
                          </div>

                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1 font-mono">Google Drive Shareable Link (Optional)</label>
                            <input
                              type="text"
                              value={newTemplateDriveLink}
                              onChange={(e) => setNewTemplateDriveLink(e.target.value)}
                              placeholder="https://drive.google.com/open?id=..."
                              className="w-full bg-white border border-slate-300 px-2.5 py-1.5 text-xs font-mono outline-none rounded"
                            />
                          </div>

                          <div>
                            <label className="block text-[8px] uppercase font-bold text-slate-600 mb-1 font-mono">File Body Text (supports Tokens like [NEIGHBOR_NAME], [DATE_OF_BIRTH], [A_NUMBER]) *</label>
                            <textarea
                              rows={5}
                              required
                              value={newTemplateContent}
                              onChange={(e) => setNewTemplateContent(e.target.value)}
                              placeholder="DECLARATION OF APPLICANT [NEIGHBOR_NAME]..."
                              className="w-full bg-white border border-slate-300 p-2 text-xs font-mono outline-none rounded leading-relaxed"
                            />
                          </div>

                          <div className="pt-1 flex gap-2 font-mono">
                            <button
                              type="button"
                              onClick={handleSaveTemplateOriginal}
                              disabled={templatesSaving}
                              className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[9px] uppercase rounded transition-all cursor-pointer shadow-sm text-center"
                            >
                              {newTemplateId ? "Update Template" : "Record Global Template"}
                            </button>
                            {newTemplateId && (
                              <button
                                type="button"
                                onClick={() => {
                                  setNewTemplateId(null);
                                  setNewTemplateName("");
                                  setNewTemplateCategory("General Filing");
                                  setNewTemplateContent("");
                                  setNewTemplateInstruction("");
                                  setNewTemplateDriveId("");
                                  setNewTemplateDriveLink("");
                                }}
                                className="px-3 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-[9px] uppercase rounded text-center cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Display original templates table list */}
                      <div className="lg:col-span-2 space-y-4 font-sans">
                        <span className="text-[8.5px] uppercase tracking-wider font-extrabold opacity-40 block font-mono bg-indigo-50/20 py-1 px-2 rounded">Master template database bank ({templates.length})</span>

                        <div className="grid grid-cols-1 gap-4 max-h-[550px] overflow-y-auto">
                          {templates.map((temp) => (
                            <div key={temp.id} className="border border-slate-200 bg-slate-50/15 p-4 rounded-lg hover:border-slate-350 transition-all space-y-3 dark:bg-zinc-850 dark:border-zinc-700">
                              <div className="flex items-start justify-between gap-4">
                                <div>
                                  <span className="text-[8.5px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-950 border border-emerald-250 px-2 py-0.5 rounded leading-none font-sans dark:bg-emerald-950 dark:text-emerald-100">{temp.category}</span>
                                  <h6 className="font-extrabold text-sm text-slate-900 dark:text-white mt-1 uppercase font-serif">{temp.name}</h6>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0 font-mono">
                                  {temp.googleDriveFileId && (
                                    <span className="text-[8.5px] border border-green-500 bg-green-50 text-green-800 rounded px-1.5 py-0.5 font-bold font-mono dark:bg-green-950 dark:text-green-200">
                                      Drive Connected
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setNewTemplateId(temp.id);
                                      setNewTemplateName(temp.name);
                                      setNewTemplateCategory(temp.category);
                                      setNewTemplateContent(temp.content);
                                      setNewTemplateInstruction(temp.instructionFolderLink || "");
                                      setNewTemplateDriveId(temp.googleDriveFileId || "");
                                      setNewTemplateDriveLink(temp.googleDriveFileLink || "");
                                    }}
                                    className="px-2 py-1 border border-slate-250 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded text-[9px] font-bold uppercase transition-all cursor-pointer"
                                  >
                                    Edit
                                  </button>
                                  {temp.googleDriveFileId && (
                                    <button
                                      type="button"
                                      onClick={() => handleSyncTemplateFromDrive(temp.id)}
                                      className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 rounded text-[9px] font-extrabold uppercase transition-all flex items-center gap-1 cursor-pointer dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-805"
                                      title="Sync latest file changes from Google Drive"
                                    >
                                      🔄 Sync Changes
                                    </button>
                                  )}
                                </div>
                              </div>

                              <p className="text-[10px] opacity-75 font-mono leading-relaxed line-clamp-3 bg-zinc-50 dark:bg-zinc-90 w-full border border-slate-150 p-2 rounded">{temp.content}</p>

                              {temp.googleDriveFileLink && (
                                <p className="text-[9px] text-emerald-850 dark:text-emerald-300 font-mono">
                                  🔗 Attached: <a href={temp.googleDriveFileLink} target="_blank" rel="noopener noreferrer" className="underline font-bold text-indigo-700 dark:text-indigo-300 hover:opacity-85">{temp.googleDriveFileLink}</a>
                                </p>
                              )}
                              {temp.lastSyncedAt && (
                                <p className="text-[8.5px] text-zinc-400 italic font-mono flex items-center gap-1 leading-normal">
                                  <span>Sync Log: Fully tracked as up-to-date with Shared Drive (Last: {new Date(temp.lastSyncedAt).toLocaleString()})</span>
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Core original Audit log component */}
                <AuditLog />
              </div>

              {/* ==================== RIGHT CONFIGURATION SIDEBAR PANEL ==================== */}
              <div className="w-full xl:w-96 shrink-0 space-y-6">
                {/* 1. Dissmissible micro saved notice banner */}
                {settingsSavedMessage && (
                  <div className="p-3 bg-emerald-50 dark:bg-zinc-850 border border-emerald-300 dark:border-emerald-800 text-emerald-805 dark:text-emerald-300 rounded font-mono text-[9px] uppercase font-bold flex items-center justify-between shadow-sm animate-fade-in">
                    <span>{settingsSavedMessage}</span>
                    <button onClick={() => setSettingsSavedMessage(null)} className="font-extrabold focus:outline-none pl-2 text-xs">×</button>
                  </div>
                )}

                {/* 2. Visual Theme & Accent Colors (Fully Functional) */}
                <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 rounded p-5 space-y-4 font-mono shadow-sm">
                  <h3 className="text-[10px] uppercase font-extrabold pb-2 border-b border-slate-250 text-indigo-900 flex items-center gap-1.5 dark:text-indigo-400">
                    <Sliders size={13} /> Theme & Accent Colors
                  </h3>

                  {/* Pre-made style views */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] uppercase font-bold opacity-60 block">Style view mode:</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { label: 'Paper Light', code: 'light' },
                        { label: 'Midnight', code: 'dark' },
                        { label: 'Warm', code: 'warm' }
                      ].map(view => (
                        <button 
                          key={view.code}
                          type="button"
                          onClick={() => {
                            setThemeMode(view.code as any);
                            setSettingsSavedMessage(`Theme mode set to ${view.label}`);
                          }}
                          className={`py-1 border text-[8px] uppercase font-bold text-center rounded focus:outline-none ${themeMode === view.code ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-zinc-900' : 'border-slate-300 hover:bg-slate-100 text-slate-700'}`}
                        >
                          {view.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Paint pallet picker console */}
                  <div className="space-y-2.5 pt-1.5">
                    <span className="text-[9px] uppercase font-bold opacity-60 block">Canvas & Sidebar Tints:</span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[8px] opacity-50 block mb-0.5 font-bold uppercase">Background</span>
                        <div className="flex gap-1.5 items-center">
                          <input 
                            type="color" 
                            value={customBgColor} 
                            onChange={(e) => {
                              setCustomBgColor(e.target.value);
                              setCustomThemeActive(true);
                            }}
                            className="w-8 h-6 p-0 border border-slate-350 cursor-pointer rounded"
                          />
                          <span className="text-[8px] font-bold uppercase select-all sm:text-[9px]">{customBgColor}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-[8px] opacity-50 block mb-0.5 font-bold uppercase">Sidebar</span>
                        <div className="flex gap-1.5 items-center">
                          <input 
                            type="color" 
                            value={customSidebarColor} 
                            onChange={(e) => {
                              setCustomSidebarColor(e.target.value);
                              setCustomThemeActive(true);
                            }}
                            className="w-8 h-6 p-0 border border-slate-350 cursor-pointer rounded"
                          />
                          <span className="text-[8px] font-bold uppercase select-all sm:text-[9px]">{customSidebarColor}</span>
                        </div>
                      </div>
                    </div>

                    {/* Brand pallet overrides */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[7.5px] uppercase opacity-55 block">Quick Overlays:</span>
                      <div className="grid grid-cols-2 gap-1.5 text-[8px] font-bold uppercase">
                        {[
                          { label: "Cozy Coffee", bg: "#FAF6EE", side: "#322015", radius: "4px" },
                          { label: "Pine Forest", bg: "#F2FAF2", side: "#173426", radius: "8px" },
                          { label: "Ocean Calm", bg: "#F1F5F9", side: "#243248", radius: "0px" },
                          { label: "Royal Purple", bg: "#FAF5FF", side: "#301A4A", radius: "12px" }
                        ].map(itm => (
                          <button
                            key={itm.label}
                            type="button"
                            onClick={() => {
                              setCustomBgColor(itm.bg);
                              setCustomSidebarColor(itm.side);
                              setCustomBorderRadius(itm.radius);
                              setCustomThemeActive(true);
                              setSettingsSavedMessage(`Theme preset applied: ${itm.label}`);
                            }}
                            className="py-1 px-1.5 border border-slate-200 rounded bg-slate-50 hover:bg-slate-100 text-[7.5px] text-left truncate flex items-center gap-1 text-slate-805 text-zinc-800"
                          >
                            <span className="w-1.5 h-1.5 rounded-full inline-block shrink-0" style={{ backgroundColor: itm.side }} />
                            {itm.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Cornor edge selection */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-150 mt-1.5">
                      <div>
                        <span className="text-[8px] opacity-50 block mb-0.5 font-bold uppercase">Border Radius</span>
                        <select 
                          value={customBorderRadius} 
                          onChange={(e) => {
                            setCustomBorderRadius(e.target.value);
                            setCustomThemeActive(true);
                          }} 
                          className="bg-white border rounded p-1 w-full text-[8.5px] font-mono cursor-pointer text-slate-800 font-bold"
                        >
                          <option value="0px">Rounded None</option>
                          <option value="4px">Medium (4px)</option>
                          <option value="8px">Large (8px)</option>
                          <option value="16px">Extra (16px)</option>
                        </select>
                      </div>
                      <div className="flex flex-col justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const activeState = !customThemeActive;
                            setCustomThemeActive(activeState);
                            localStorage.setItem('customThemeActive', String(activeState));
                            localStorage.setItem('customBgColor', customBgColor);
                            localStorage.setItem('customSidebarColor', customSidebarColor);
                            localStorage.setItem('customBorderRadius', customBorderRadius);
                            setSettingsSavedMessage(`Palette setting ${activeState ? 'Enabled' : 'Disabled'}`);
                          }}
                          className={`py-1.5 border text-[8px] uppercase font-bold text-center rounded transition-all focus:outline-none ${customThemeActive ? 'bg-emerald-600 border-emerald-650 text-white font-extrabold shadow-sm' : 'bg-slate-900 border-slate-950 text-white font-extrabold shadow-sm'}`}
                        >
                          {customThemeActive ? "✔ Palette Active" : "Apply Custom"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Personalization & Sidebar Widgets (Fully Functional) */}
                <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 rounded p-5 space-y-3 font-mono shadow-sm">
                  <h3 className="text-[10px] uppercase font-extrabold pb-2 border-b border-slate-200 text-indigo-900 flex items-center gap-1.5 dark:text-indigo-400">
                    <LayoutTemplate size={13} /> Sidebar Helper Modules
                  </h3>
                  <div className="p-3 bg-slate-50 dark:bg-zinc-800 rounded border border-slate-200 flex flex-col gap-2">
                    {[
                      { id: 'chkPanelStats3', label: 'Metrics Highlight Row', key: 'showStats' },
                      { id: 'chkPanelTodos3', label: 'Advocate Quick Tasks', key: 'showQuickTodos' },
                      { id: 'chkPanelActv3', label: 'Recent Files Actions log', key: 'showActivities' },
                      { id: 'chkPanelShort3', label: 'Reference Shortcuts Help', key: 'showShortcuts' }
                    ].map((panel) => (
                      <div key={panel.id} className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          id={panel.id}
                          className="cursor-pointer shrink-0"
                          checked={(panelConfig as any)[panel.key]} 
                          onChange={(e) => {
                            const updated = { ...panelConfig, [panel.key]: e.target.checked };
                            setPanelConfig(updated);
                            localStorage.setItem('elbarrio_panel_config', JSON.stringify(updated));
                            setSettingsSavedMessage(`Sidebar config updated successfully!`);
                          }}
                        />
                        <label htmlFor={panel.id} className="cursor-pointer font-bold select-none text-[8.5px] uppercase tracking-wider text-slate-755 dark:text-zinc-300">{panel.label}</label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Accessibility Multpliers (Fully Functional) */}
                <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 rounded p-5 space-y-3.5 font-mono shadow-sm">
                  <h3 className="text-[10px] uppercase font-extrabold pb-2 border-b border-slate-200 text-indigo-900 flex items-center gap-1.5 dark:text-indigo-400">
                    <Accessibility size={13} /> Custom Accessibility
                  </h3>

                  {/* Sizing multipliers */}
                  <div className="space-y-1.5">
                    <span className="text-[8.5px] uppercase font-bold opacity-65 block">Adaptive Text Magnifier:</span>
                    <div className="grid grid-cols-4 gap-1">
                      {['small', 'medium', 'large', 'humongous'].map(size => (
                        <button 
                          key={size}
                          type="button"
                          onClick={() => {
                            setFontSizeMultiplier(size as any);
                            setSettingsSavedMessage(`Visual scale set to: ${size}`);
                          }}
                          className={`py-1 border text-[7px] font-bold uppercase rounded text-center focus:outline-none ${fontSizeMultiplier === size ? 'bg-slate-900 border-slate-900 text-white font-extrabold' : 'border-slate-300 hover:bg-slate-100 text-slate-705 font-extrabold'}`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* High contrast modes */}
                  <div className="space-y-1">
                    <span className="text-[8.5px] uppercase font-bold opacity-65 block">Contrast modes:</span>
                    <button 
                      type="button"
                      onClick={() => {
                        const state = !highContrastActive;
                        setHighContrastActive(state);
                        setSettingsSavedMessage(`High Contrast set to ${state ? 'ENABLED' : 'DISABLED'}`);
                      }}
                      className={`w-full py-1.5 border text-[8.5px] text-center uppercase font-bold rounded focus:outline-none transition-all ${highContrastActive ? 'bg-indigo-900 text-white border-indigo-900 font-extrabold' : 'border-slate-300 hover:bg-slate-100 text-slate-705 font-extrabold'}`}
                    >
                      {highContrastActive ? 'Disable High Contrast (Active)' : 'Enable High Contrast'}
                    </button>
                  </div>
                </div>

                {/* 5. Intake Category / Form Settings */}
                <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 rounded p-5 space-y-3 font-mono shadow-sm">
                  <h3 className="text-[10px] uppercase font-extrabold pb-2 border-b border-slate-200 text-indigo-900 flex items-center gap-1.5 dark:text-indigo-400">
                    <FileSignature size={13} /> Intake Form Setup
                  </h3>
                  <p className="text-[8.5px] opacity-65 leading-relaxed">View and align default categories displayed in active self-check-in lobby streams.</p>
                  <div className="p-3 bg-slate-50 dark:bg-zinc-805 rounded border border-slate-150 space-y-2 text-slate-705 text-[8.5px] font-bold uppercase">
                    <div className="flex justify-between items-center text-slate-705">
                      <span>Legal Clinic Triage</span>
                      <span className="text-emerald-705 font-extrabold uppercase select-none">● Enabled</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-705">
                      <span>Social Services Care</span>
                      <span className="text-emerald-705 font-extrabold uppercase select-none">● Enabled</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-705 opacity-50">
                      <span>Healthcare Navigator Advocacy</span>
                      <span className="text-slate-400 uppercase select-none">Disabled</span>
                    </div>
                  </div>
                </div>

                {/* 6. Access Logs Simulator Panel */}
                <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 rounded p-5 space-y-3 font-mono shadow-sm">
                  <div className="flex items-center gap-1.5 border-b pb-2">
                    <Lock size={13} className="text-amber-600 animate-pulse shrink-0" />
                    <span className="text-[10px] uppercase font-extrabold text-indigo-900 dark:text-indigo-400">Security Access Logs</span>
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto font-mono text-[8.5px]">
                    {[
                      { time: "19:24:12 UTC", user: "director@yourdomain.org", action: "Google OAuth Access Token issued", code: "ACTIVE" },
                      { time: "18:40:55 UTC", user: "director@elbarrio.org", action: "Advocate Permissions refreshed", code: "DIRECTOR" },
                      { time: "18:15:02 UTC", user: "system-agent", action: "Sandbox database replication completed", code: "SUCCESS" },
                      { time: "17:30:10 UTC", user: "reception-desk-1", action: "Kiosk intake entry registered", code: "NEIGHBOR" }
                    ].map((log, lIdx) => (
                      <div key={lIdx} className="p-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 rounded flex flex-col gap-0.5 animate-fade-in">
                        <div className="flex justify-between font-bold text-[7.5px] opacity-60">
                          <span>{log.time}</span>
                          <span className="bg-indigo-50 dark:bg-indigo-950 text-indigo-805 dark:text-indigo-350 px-1 rounded transform scale-90">{log.code}</span>
                        </div>
                        <span className="font-bold text-slate-855 dark:text-zinc-200 pr-1 truncate">{log.user}</span>
                        <span className="text-slate-500 italic font-sans text-[8px]">{log.action}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 7. Quick Role & Access Assignment panel (Fully Functional with backend database handler!) */}
                <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 rounded p-5 space-y-3 font-mono shadow-sm">
                  <h3 className="text-[10px] uppercase font-extrabold pb-2 border-b border-slate-200 text-indigo-900 flex items-center gap-1.5 dark:text-indigo-400">
                    <ShieldCheck size={13} /> Delegate Access Levels
                  </h3>
                  
                  {(userRole === 'manager' || userRole === 'director' || userRole === 'lawyer') ? (
                    <div className="space-y-3 font-sans">
                      <p className="text-[8px] font-mono text-slate-500 font-bold">* Manager Clearance level verified. Shift whitelisted roles dynamically below to update permissions across databases.</p>
                      <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 text-[8.5px] font-mono">
                        {staffUsers.length === 0 ? (
                          <p className="italic text-slate-400 text-center py-2 font-mono">No whitelisted staff found.</p>
                        ) : (
                          staffUsers.map((su) => (
                            <div key={su.email} className="p-2 bg-slate-50 dark:bg-zinc-850 rounded border border-slate-205 flex items-center justify-between gap-1.5">
                              <div className="truncate pr-1 px-1 flex-1 select-all">
                                <p className="font-bold text-slate-900 dark:text-zinc-100 truncate">{su.name || "Unnamed Advocate"}</p>
                                <p className="text-[7.5px] text-gray-500 truncate">{su.email}</p>
                              </div>
                              <select 
                                value={su.role}
                                onChange={(e) => {
                                  handleUpdateStaffUser(su.email, { role: e.target.value });
                                  setSettingsSavedMessage(`Assigned ${su.name || su.email} ➔ ${e.target.value.replace(/-/g, ' ')}`);
                                }}
                                className="bg-white border rounded p-1 text-[8px] font-bold uppercase shrink-0 text-slate-800 cursor-pointer"
                              >
                                <option value="director">Director</option>
                                <option value="manager">Manager</option>
                                <option value="lawyer">Lawyer</option>
                                <option value="contributor">Contributor</option>
                                <option value="social-worker-intern">Social Worker Intern</option>
                                <option value="viewer">Viewer</option>
                              </select>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-red-50 dark:bg-[#2e1d1a] border border-red-200 dark:border-red-900 rounded text-[9.5px] leading-relaxed text-slate-705 dark:text-red-200 font-bold">
                      <p className="font-bold text-red-800 dark:text-red-400 uppercase font-mono flex items-center gap-1 mb-1">
                        <Lock size={12} /> Access Denied
                      </p>
                      Role assignments are strictly restricted to Manager, Lawyer or Director clearance. Your current rank: <span className="underline font-bold uppercase">{userRole}</span>.
                    </div>
                  )}
                </div>

              </div>
            </div>
            ) : (
              <div className="flex flex-col h-full overflow-hidden">
                {/* 1. Lobby Reception & Waitlist Dashboard */}
                <div className="border-b border-slate-200 bg-slate-50 relative font-mono select-none">
                  {/* Collapsible Toggle Header Bar */}
                  <div 
                    onClick={() => setIsWaitlistCollapsed(!isWaitlistCollapsed)}
                    className="p-4 sm:p-5 flex items-center justify-between cursor-pointer hover:bg-slate-200/60 transition-all"
                  >
                    <div className="flex items-center gap-2.5">
                      <Clock size={15} className={`text-indigo-650 ${(Array.isArray(waitlistData) ? waitlistData : []).filter((w: any) => w.status !== 'completed').length > 0 ? "animate-pulse" : ""}`} />
                      <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-widest text-indigo-950 flex flex-wrap items-center gap-2">
                          <span>Reception Desk Live Waitlist</span>
                          <span className="bg-indigo-100 text-indigo-950 border border-indigo-200 text-[10px] px-2 py-0.5 rounded-full font-sans font-extrabold leading-none shrink-0 normal-case">
                            {(Array.isArray(waitlistData) ? waitlistData : []).filter((w: any) => w.status !== 'completed').length} Neighbors Waiting
                          </span>
                        </h4>
                        <p className="text-[9px] opacity-60 hidden sm:block mt-0.5">Real-time arrival queue of on-site self-registered check-ins.</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[9.5px] uppercase font-bold text-indigo-800 tracking-wider font-mono bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                        {isWaitlistCollapsed ? "Expand" : "Hide"}
                      </span>
                      <ChevronDown size={14} className={`text-indigo-600 transition-transform duration-200 ${!isWaitlistCollapsed ? "rotate-180" : ""}`} />
                    </div>
                  </div>

                  {!isWaitlistCollapsed && (
                    <div className="px-6 pb-6 space-y-4 border-t border-slate-200/60 pt-4">
                      {/* Categories custom settings toggle for Managers */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/40 pb-3">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Waitlist Management Actions</span>
                        {(userRole === 'manager' || userRole === 'director' || userRole === 'lawyer') && (
                          <button 
                            onClick={(e) => {
                              showCustomizeCategories ? setShowCustomizeCategories(false) : setShowCustomizeCategories(true);
                            }}
                            className="px-3 py-1 bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-900 rounded text-[9.5px] uppercase font-bold flex items-center gap-1 transition-all cursor-pointer"
                          >
                            ⚙ Customize Service Types
                          </button>
                        )}
                      </div>

                      {/* Customizable Categories Editor */}
                      {showCustomizeCategories && (
                        <div className="p-4 border border-indigo-100 rounded-lg bg-white space-y-3">
                          <span className="text-[10px] uppercase font-bold text-indigo-900">Manage Service Categories Dropdown List</span>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {customCategories.map((c) => (
                              <span key={c} className="bg-slate-100 border border-slate-300 text-slate-800 rounded px-2.5 py-1 text-[9px] font-bold uppercase flex items-center gap-1.5 leading-none">
                                {c}
                                <button 
                                  type="button"
                                  onClick={() => handleRemoveCategory(c)}
                                  className="text-red-500 font-bold hover:scale-110 transition-all font-sans text-[11px] cursor-pointer"
                                  title="Delete category"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center gap-2 max-w-sm pt-2">
                            <input 
                              type="text" 
                              placeholder="New category name (e.g. food pantry)"
                              value={newCategoryInput}
                              onChange={(e) => setNewCategoryInput(e.target.value)}
                              className="bg-slate-50 border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500 rounded font-mono w-full"
                              onKeyDown={(e) => { if (e.key === 'Enter') handleAddCategory(); }}
                            />
                            <button 
                              onClick={handleAddCategory}
                              className="bg-indigo-600 hover:bg-indigo-700 text-indigo-900 hover:text-white font-bold uppercase text-[10px] px-4 py-2 rounded shrink-0 border border-indigo-200 cursor-pointer"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Queue Items List */}
                      {(Array.isArray(waitlistData) ? waitlistData : []).filter((w: any) => w.status !== 'completed').length === 0 ? (
                        <div className="p-4 border border-slate-200/50 rounded bg-white text-center text-zinc-400 italic text-[10px]">
                          No checked-in neighbors currently waiting in the lobby. Keep up the amazing work!
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-56 overflow-y-auto pr-1">
                          {waitlistData
                            .filter(w => w.status !== 'completed')
                            .map((item) => (
                              <div 
                                key={item.id} 
                                className="bg-white p-3.5 border border-indigo-100 rounded shadow-sm hover:border-indigo-400 transition-all flex flex-col justify-between gap-3 text-xs text-slate-800"
                              >
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="font-extrabold text-slate-900 uppercase tracking-tight">{item.fullName}</span>
                                    <span className="text-[8px] bg-slate-100 border border-slate-200 opacity-60 rounded px-1.5 py-0.5 leading-none">
                                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-[9.5px] opacity-75">
                                    <span>📞 {item.cellPhone}</span>
                                    <span className="text-indigo-900 font-bold">📑 {item.serviceCategory.toUpperCase()}</span>
                                  </div>
                                  {item.aNumber && <p className="text-[9px] opacity-60">Alien Registration: {item.aNumber}</p>}
                                  {item.email && <p className="text-[9px] opacity-65">Email Reference: {item.email}</p>}
                                </div>

                                <div className="border-t border-slate-150 pt-2.5 flex items-center justify-between gap-2.5">
                                  {item.assignedVolunteerName ? (
                                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-900 bg-indigo-50 px-2 py-1 border border-indigo-200 rounded">
                                      <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-pulse" />
                                      <span>Assigned to: {item.assignedVolunteerName}</span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1.2 leading-none">
                                      <label className="text-[8.5px] font-bold opacity-50 uppercase mr-1">Assign:</label>
                                      <select
                                        onChange={(e) => {
                                          if (e.target.value) {
                                            handleAssignWaitlist(item.id, e.target.value);
                                          }
                                        }}
                                        className="bg-white border rounded text-[9.5px] py-1 px-1.5 outline-none font-bold text-indigo-950 uppercase cursor-pointer"
                                        defaultValue=""
                                      >
                                        <option value="">-- Choose Advocate --</option>
                                        {(Array.isArray(volunteers) ? volunteers : []).map((v: any) => (
                                          <option key={v.id} value={v.id}>{v.name}</option>
                                        ))}
                                      </select>
                                    </div>
                                  )}

                                  <button 
                                    onClick={() => handleCompleteWaitlist(item.id)}
                                    className="px-3 py-1 border border-emerald-500 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[9px] uppercase rounded tracking-wider transition-all cursor-pointer shadow-sm ml-auto"
                                  >
                                    ✔ Resolve
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 2. Standard Case Directory Header with Live Search Box */}
                <div className="p-6 border-b border-slate-200 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono select-none">
                  <div className="relative max-w-sm w-full">
                    <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                    <input 
                      type="text"
                      placeholder="Search files by first, last, full name or A-number..."
                      value={caseSearchQuery}
                      onChange={(e) => setCaseSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 font-mono text-xs outline-none focus:border-indigo-500 rounded"
                    />
                  </div>
                  <div className="text-[10px] opacity-60">
                    Showing {neighbors.filter(c => {
                      const q = caseSearchQuery.toLowerCase().replace(/[,.]/g, ' ').trim();
                      if (!q) return true;
                      const nameMatches = c.fullName.toLowerCase().includes(q) || 
                        c.fullName.toLowerCase().split(' ').some(part => q.split(' ').includes(part));
                      const aNumberMatches = c.aNumber && c.aNumber.toLowerCase().replace(/[-]/g, '').includes(q.replace(/[-]/g, ''));
                      const idMatches = c.id.toLowerCase().includes(q);
                      const originMatches = c.countryOfOrigin && c.countryOfOrigin.toLowerCase().includes(q);
                      return nameMatches || aNumberMatches || idMatches || originMatches;
                    }).length} of {neighbors.length} case matter files
                  </div>
                </div>

                {/* Scroll Buttons for Mobile View (hidden on standard md+ screen size) */}
                <div className="md:hidden flex justify-end gap-2 px-6 py-2 bg-slate-50 border-b border-slate-200 select-none font-mono">
                  <button 
                    type="button"
                    onClick={() => {
                      const el = document.querySelector("#mobile-directory-scroller div");
                      if (el) el.scrollBy({ left: -155, behavior: "smooth" });
                    }}
                    className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded text-[9px] font-bold uppercase tracking-wider text-slate-700 cursor-pointer active:scale-95 transition-all"
                  >
                    ◀ Scroll Left
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      const el = document.querySelector("#mobile-directory-scroller div");
                      if (el) el.scrollBy({ left: 155, behavior: "smooth" });
                    }}
                    className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded text-[9px] font-bold uppercase tracking-wider text-slate-700 cursor-pointer active:scale-95 transition-all"
                  >
                    Scroll Right ▶
                  </button>
                </div>

                {/* 3. Render neighbor folder records row list */}
                <div id="mobile-directory-scroller" className="flex-1 overflow-x-auto overflow-y-auto scroll-smooth">
                  <NeighborList
                    recentNeighborIds={recentNeighborIds}
                    showSubTab={neighborSubTab}
                    onSubTabChange={setNeighborSubTab}
                    onSelect={(id) => {
                      setSelectedNeighborId(id);
                      setRecentNeighborIds(prev => {
                        const deduped = [id, ...prev.filter(x => x !== id)];
                        return deduped.slice(0, 20);
                      });
                    }}
                    
                    neighbors={neighbors.filter(c => {
                      const q = caseSearchQuery.toLowerCase().replace(/[,.]/g, ' ').trim();
                      if (!q) return true;
                      const nameMatches = c.fullName.toLowerCase().includes(q) || 
                        c.fullName.toLowerCase().split(' ').some(part => q.split(' ').includes(part));
                      const aNumberMatches = c.aNumber && c.aNumber.toLowerCase().replace(/[-]/g, '').includes(q.replace(/[-]/g, ''));
                      const idMatches = c.id.toLowerCase().includes(q);
                      const originMatches = c.countryOfOrigin && c.countryOfOrigin.toLowerCase().includes(q);
                      return nameMatches || aNumberMatches || idMatches || originMatches;
                    })} 
                  />
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Staff standard intake modal entry */}
      <AnimatePresence>
        {showIntake && (
          staffIntakeStep === 'services' ? (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-white border-2 border-indigo-950/20 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden text-slate-800 font-sans"
              >
                {/* Modal Title Banner */}
                <div className="bg-indigo-950 text-white p-6 relative">
                  <button 
                    type="button" 
                    onClick={() => setShowIntake(false)}
                    className="absolute top-4 right-4 text-white/70 hover:text-white p-1 hover:bg-white/10 rounded transition-all cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                  <h3 className="font-serif italic text-lg font-bold">New Neighbor Case Intake Coordinator</h3>
                  <p className="text-[10px] text-indigo-200 mt-1 uppercase font-mono tracking-widest">Select Sought Services Line</p>
                </div>

                {/* Checklist options */}
                <div className="p-6">
                  <p className="text-xs text-slate-500 mb-4 leading-normal font-sans">
                    Check which services this neighbor requests today. Based on the selected lines, the system matches the correct intake casework paperwork schemas dynamically.
                  </p>

                  <div className="space-y-3 font-sans">
                    {(kioskServiceCards.length > 0 ? kioskServiceCards : [
                      { id: 'legal-aid', label: 'Immigration Legal Aid', description: 'Asylum, work authorization, deportation defense, family petitions', icon: '⚖️', color: 'indigo', active: true },
                      { id: 'housing', label: 'Housing Advocacy & Support', description: 'Emergency shelter, eviction defense, housing referrals, tenant rights', icon: '🏠', color: 'teal', active: true },
                      { id: 'social-services', label: 'Social Services & MSW Support', description: 'Case management, crisis relief, food security, referrals', icon: '🤝', color: 'emerald', active: true },
                      { id: 'english-lessons', label: 'English Lessons (Adult ESOL Courses)', description: 'Conversational English learning cohorts', icon: '📚', color: 'sky', active: true },
                      { id: 'other', label: 'Other Community Advocacy', description: 'Utility assistance, general queries, translation needs', icon: '🌟', color: 'purple', active: true }
                    ]).filter((c: any) => c.active !== false).sort((a: any, b: any) => (a.order || 0) - (b.order || 0)).map((svc: any) => {
                      const isChecked = selectedStaffServices.includes(svc.id);
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => {
                            if (isChecked) {
                              setSelectedStaffServices(selectedStaffServices.filter(x => x !== svc.id));
                            } else {
                              setSelectedStaffServices([...selectedStaffServices, svc.id]);
                            }
                          }}
                          className={`w-full flex items-center gap-3.5 p-4 border-2 rounded-lg text-left transition-all cursor-pointer ${
                            isChecked 
                              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 ring-1 ring-indigo-600/30' 
                              : `bg-slate-50 border-slate-200/80 ${svc.bgClass}`
                          }`}
                        >
                          <span className="text-2xl select-none shrink-0">{svc.icon}</span>
                          <div className="flex-1 select-none">
                            <span className="font-bold text-xs uppercase tracking-wide block text-slate-800">{svc.label}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5 leading-normal">{svc.desc}</span>
                          </div>
                          <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                            isChecked ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'
                          }`}>
                            {isChecked && <Check size={11} strokeWidth={3} />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="bg-slate-50 p-4 border-t border-slate-200/80 flex items-center justify-between gap-3 font-sans">
                  <button
                    type="button"
                    onClick={() => setShowIntake(false)}
                    className="px-4 py-2 text-xs font-bold uppercase text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    disabled={selectedStaffServices.length === 0}
                    onClick={() => setStaffIntakeStep('form')}
                    className={`px-5 py-2.5 text-xs font-bold uppercase font-mono tracking-widest rounded shadow transition-all flex items-center gap-1.5 cursor-pointer ${
                      selectedStaffServices.length > 0 
                        ? 'bg-slate-950 text-white hover:bg-indigo-950' 
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    }`}
                  >
                    <span>Continue to Form</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </motion.div>
            </div>
          ) : selectedStaffServices.includes('legal-aid') && selectedStaffServices.includes('social-services') ? (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center">
              <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col">
                <div className="bg-indigo-950 text-white p-4 flex items-center justify-between shrink-0">
                  <span className="text-xs font-bold font-mono uppercase tracking-widest text-emerald-400">⚡ COMPREHENSIVE MERGED INTAKE ACTIVATED</span>
                  <button 
                    onClick={() => setShowIntake(false)}
                    className="text-white/70 hover:text-white p-1 hover:bg-white/10 rounded cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                  <MergedIntakeForm 
                    isGuest={false}
                    onClose={() => setShowIntake(false)} 
                    onSuccess={() => { setShowIntake(false); fetchIntakesData(); }} 
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center">
              <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col">
                <div className="bg-slate-900 text-white p-4 flex items-center justify-between shrink-0">
                  <span className="text-xs font-bold font-mono uppercase tracking-widest text-indigo-400">📋 STANDARD CASE INTAKE STATUS ACTIVE</span>
                  <button 
                    onClick={() => setShowIntake(false)}
                    className="text-white/70 hover:text-white p-1 hover:bg-white/10 rounded cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                  <IntakeForm 
                    isGuest={false}
                    onClose={() => setShowIntake(false)} 
                    onSuccess={() => { setShowIntake(false); fetchIntakesData(); }} 
                  />
                </div>
              </div>
            </div>
          )
        )}
      </AnimatePresence>

      {/* 4. CLINIC TABLET KIOSK WORKBENCH (CONTAINED PRIVACY MODE) */}
      <AnimatePresence>
        {kioskModeActive && (
          <div className="fixed inset-0 z-50 bg-[#fbfaf8] flex flex-col justify-between p-6 overflow-hidden text-slate-800">
            
            {/* Header with Exit controls */}
            <div className="max-w-5xl mx-auto w-full flex items-center justify-between border-b border-indigo-300/30 pb-4">
              <div className="flex items-center gap-3">
                {orgLogo ? (
                  <img 
                    src={orgLogo} 
                    alt={orgName} 
                    className="w-12 h-12 rounded object-cover shadow border border-slate-350 shrink-0" 
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "";
                    }}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white shrink-0">
                    <Heart size={20} className="fill-current" />
                  </div>
                )}
                <div>
                  <h3 className="text-md font-serif italic font-bold text-indigo-950 flex items-center gap-2 leading-none">
                    <span>{orgName}</span>
                  </h3>
                  <p className="text-[9px] font-mono tracking-widest text-indigo-800 uppercase font-bold mt-1">
                    {orgTagline || "Confidential Case Tablet Kiosk Mode • Safe Sanctuary space"}
                  </p>
                  <p className="text-[8px] text-slate-500 font-mono mt-0.5 mb-2">KIOSK ACCESS ONLY: SELF-REGISTRATION & VIEW-ONLY CASE TRACE</p>
                  
                  {/* Global Language Toggler */}
                  <div className="bg-gradient-to-r from-indigo-50 to-indigo-100/50 border border-indigo-200/85 rounded-xl p-3 mt-2 shadow-sm max-w-sm select-none">
                    <span className="block text-[8px] font-bold text-indigo-950 uppercase tracking-wider mb-2 font-mono flex items-center gap-1.5 justify-center sm:justify-start">
                      <Globe size={11} className="text-indigo-600 animate-pulse" />
                      {kioskLang === 'EN' ? 'Select Preferred Language & Keyboard Layout:' :
                       kioskLang === 'SP' ? 'Seleccione Idioma de Preferencia y Teclado:' :
                       kioskLang === 'FR' ? 'Sélectionner la Langue et Clavier :' :
                       'اختر اللغة المفضلة وتهيئة لوحة المفاتيح:'}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5 justify-center sm:justify-start">
                      {[
                        { code: 'EN', name: 'English 🇺🇸' },
                        { code: 'SP', name: 'Español 🇲🇽' },
                        { code: 'FR', name: 'Français 🇫🇷' },
                        { code: 'AR', name: 'العربية 🇸🇦' }
                      ].map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => setKioskLang(lang.code as any)}
                          className={`px-3 py-1.5 text-[9.5px] font-bold uppercase rounded-lg border transition-all flex items-center gap-1 cursor-pointer ${
                            kioskLang === lang.code 
                              ? 'bg-indigo-900 border-indigo-900 text-white shadow ring-2 ring-indigo-500/30 scale-102' 
                              : 'bg-white border-slate-200 hover:bg-slate-50 text-indigo-950 shadow-sm'
                          }`}
                        >
                          {lang.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                {showKioskExitPrompt ? (
                  <div className="flex flex-row items-center gap-2 bg-indigo-50 border border-indigo-200 p-2 rounded shadow-lg z-50 text-slate-800">
                    <div className="flex flex-col md:flex-row gap-1.5">
                      <input 
                        type="email" 
                        placeholder="Staff Email (advocate@elbarrio.org)"
                        value={kioskExitEmail}
                        onChange={(e) => setKioskExitEmail(e.target.value)}
                        className="bg-white border border-indigo-300 rounded px-2 py-1 text-[10px] text-indigo-950 font-mono outline-none w-48"
                      />
                      <select 
                        value={kioskExitRank}
                        onChange={(e) => setKioskExitRank(e.target.value)}
                        className="bg-white border border-indigo-300 rounded px-1.5 py-1 text-[10px] text-indigo-950 font-mono outline-none"
                      >
                        <option value="director">Director / Advocate Chief</option>
                        <option value="manager">Staff Lawyer / Manager</option>
                        <option value="contributor">Contributor / Clerk</option>
                        <option value="viewer">Viewer (Read-Only)</option>
                        <option value="social-worker-intern">Social Worker Intern</option>
                        <option value="social-service-volunteer">Social Service Volunteer</option>
                        <option value="english-language-volunteer">English Language Volunteer</option>
                        <option value="interpreting-translation-volunteer">Interpreting / Translation Volunteer</option>
                        <option value="legal-aid-volunteer">Legal Aid Volunteer</option>
                        <option value="operations-volunteer">Operations Volunteer</option>
                        <option value="general-volunteer">General Volunteer</option>
                      </select>
                      <input 
                        type="password" 
                        placeholder="Admin Key ('exit')"
                        value={kioskExitCode}
                        onChange={(e) => setKioskExitCode(e.target.value)}
                        className="bg-white border border-indigo-300 rounded px-2 py-1 text-[10px] text-indigo-950 font-mono outline-none w-28"
                      />
                    </div>
                    <div className="flex items-center gap-1 mt-2 md:mt-0">
                      <button 
                        onClick={handleExitKioskMode}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 uppercase text-[9.5px] font-bold rounded cursor-pointer transition-all"
                      >
                        Authorize Exit
                      </button>
                      <button 
                        onClick={() => { setShowKioskExitPrompt(false); setKioskExitCode(""); setKioskExitEmail(""); }}
                        className="text-indigo-950 hover:bg-white/40 border border-transparent px-2 py-1 text-[9.5px] uppercase font-bold cursor-pointer rounded"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => setShowKioskExitPrompt(true)}
                    className="flex items-center gap-1.5 px-4.5 py-2 border border-indigo-400 text-indigo-900 uppercase font-mono text-[9.5px] font-bold hover:bg-indigo-50 transition-all rounded cursor-pointer"
                  >
                    <Unlock size={11} />
                    <span>Return to Staff Office</span>
                  </button>
                )}
              </div>
            </div>

            {/* KIOSK NAVIGATION CONTROLS (BACK, NEXT, UNDO, REDO) */}
            {kioskSubTab !== 'language_select' && (
              <div className="max-w-5xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-3 bg-indigo-50 border border-indigo-200 p-3.5 rounded-xl shadow-sm mt-3.5 select-none shrink-0">
                
                {/* Back / Forward Step Buttons */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    disabled={kioskHistory.length === 0}
                    onClick={handleKioskBack}
                    className={`flex-1 sm:flex-none px-4 py-2 text-xs font-extrabold uppercase rounded-lg border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      kioskHistory.length > 0
                        ? 'bg-white hover:bg-slate-50 border-slate-350 text-indigo-950 active:scale-97 hover:border-slate-400'
                        : 'bg-indigo-100/30 text-indigo-900/30 border-transparent cursor-not-allowed opacity-50'
                    }`}
                  >
                    <ChevronLeft size={14} className="shrink-0 text-indigo-600" />
                    <span>{kioskLang === 'EN' ? 'Back' : kioskLang === 'SP' ? 'Atrás' : kioskLang === 'FR' ? 'Retour' : kioskLang === 'HT' ? 'Retounen' : 'السابق'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={kioskForwardHistory.length === 0}
                    onClick={handleKioskForward}
                    className={`flex-1 sm:flex-none px-4 py-2 text-xs font-extrabold uppercase rounded-lg border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      kioskForwardHistory.length > 0
                        ? 'bg-white hover:bg-slate-50 border-slate-350 text-indigo-950 active:scale-97 hover:border-slate-400'
                        : 'bg-indigo-100/30 text-indigo-900/30 border-transparent cursor-not-allowed opacity-50'
                    }`}
                  >
                    <span>{kioskLang === 'EN' ? 'Next' : kioskLang === 'SP' ? 'Siguiente' : kioskLang === 'FR' ? 'Suivant' : 'التالي'}</span>
                    <ChevronRight size={14} className="shrink-0 text-indigo-600" />
                  </button>
                </div>

                {/* Title representation of current screen */}
                <div className="hidden md:flex items-center gap-2 text-xs font-mono font-bold text-indigo-950 uppercase tracking-widest">
                  <span className="w-2 h-2 rounded bg-indigo-600 animate-ping"></span>
                  <span>
                    {kioskSubTab === 'language_select' ? (kioskLang === 'EN' ? 'Portal Welcome / Idioma' : kioskLang === 'SP' ? 'Bienvenida del Portal' : 'Language Gateway') :              
                     kioskSubTab === 'landing' ? (kioskLang === 'EN' ? 'Visitor Status Selection' : kioskLang === 'SP' ? 'Selección de Estado' : 'Visitor Status') :
                     kioskSubTab === 'services_selection' ? (kioskLang === 'EN' ? 'Service Questionnaire' : kioskLang === 'SP' ? 'Cuestionario de Servicio' : 'Services Questionnaire') :
                     kioskSubTab === 'social_intake' ? (kioskLang === 'EN' ? 'Social Services Intake' : kioskLang === 'SP' ? 'Admisión de Trabajo Social' : 'Social Service Form') :
                     kioskSubTab === 'intake' ? (kioskLang === 'EN' ? 'Legal Aid Registration' : kioskLang === 'SP' ? 'Registro de Ayuda Legal' : 'Legal Intake') :
                     kioskSubTab === 'merged_intake' ? (kioskLang === 'EN' ? 'Merged Intake' : kioskLang === 'SP' ? 'Admisión Unificada' : 'Merged Intake Form') :
                     kioskSubTab === 'queue' ? (kioskLang === 'EN' ? 'Self Check-In Checkpost' : kioskLang === 'SP' ? 'Registrarse en Espera' : 'Queue Sign-In') :
                     kioskSubTab === 'browse' ? (kioskLang === 'EN' ? 'Verify Case Status' : kioskLang === 'SP' ? 'Verificar Estado del Caso' : 'Case Directory Browser') :
                     'Kiosk Workbench'}
                  </span>
                </div>

                {/* Direct Undo / Redo Database Access Buttons for Neighbors (Live Form Safe-state Undoers) */}
                <div className="flex items-center gap-1 bg-white border border-indigo-100 rounded-lg p-1 shadow-sm select-none shrink-0 w-full sm:w-auto justify-center">
                  <button
                    type="button"
                    disabled={!undoStatus.canUndo}
                    onClick={handleGlobalUndo}
                    title={`Undo check-in or action (Past states: ${undoStatus.undoCount})`}
                    className={`flex-1 sm:flex-none px-3 py-1.5 text-[11px] font-bold rounded-md flex items-center justify-center gap-1.5 transition-all text-indigo-950 border cursor-pointer ${
                      undoStatus.canUndo 
                        ? 'bg-slate-50 hover:bg-slate-100 border-indigo-250 active:scale-97' 
                        : 'bg-slate-50/50 text-slate-400 border-transparent cursor-not-allowed opacity-50'
                    }`}
                  >
                    <Undo size={12} className="shrink-0 text-indigo-600" />
                    <span>{kioskLang === 'EN' ? 'Undo' : kioskLang === 'SP' ? 'Deshacer' : kioskLang === 'FR' ? 'Annuler' : 'تراجع'}</span>
                    {undoStatus.undoCount > 0 && (
                      <span className="bg-indigo-100 text-indigo-800 text-[8.5px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                        {undoStatus.undoCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={!undoStatus.canRedo}
                    onClick={handleGlobalRedo}
                    title={`Redo check-in or action (Redoables: ${undoStatus.redoCount})`}
                    className={`flex-1 sm:flex-none px-3 py-1.5 text-[11px] font-bold rounded-md flex items-center justify-center gap-1.5 transition-all text-indigo-950 border cursor-pointer ${
                      undoStatus.canRedo 
                        ? 'bg-slate-50 hover:bg-slate-100 border-indigo-250 active:scale-97' 
                        : 'bg-slate-50/50 text-slate-400 border-transparent cursor-not-allowed opacity-50'
                    }`}
                  >
                    <Redo size={12} className="shrink-0 text-emerald-600" />
                    <span>{kioskLang === 'EN' ? 'Redo' : kioskLang === 'SP' ? 'Rehacer' : kioskLang === 'FR' ? 'Rétablir' : 'إعادة'}</span>
                    {undoStatus.redoCount > 0 && (
                      <span className="bg-emerald-100 text-emerald-800 text-[8.5px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                        {undoStatus.redoCount}
                      </span>
                    )}
                  </button>
                </div>

              </div>
            )}

            {/* Tab switches for Kiosk options */}
            {!kioskSelectedClientId && kioskSubTab !== 'landing' && kioskSubTab !== 'follow_choice' && kioskSubTab !== 'language_select' && kioskSubTab !== 'services_selection' && kioskSubTab !== 'social_intake' && (
              <div className="max-w-5xl mx-auto w-full flex flex-col sm:flex-row gap-2 border-b border-indigo-200 bg-indigo-50/5 p-1 rounded mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setKioskSubTab("landing");
                    setIsFirstTimeVis(null);
                    setCheckInSuccessMsg("");
                  }}
                  className="px-4 py-3 text-center uppercase tracking-wider font-extrabold text-[11px] rounded bg-white hover:bg-slate-100 border border-slate-300 text-indigo-950 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <span>🏠 {kioskLang === 'EN' ? 'Home' : kioskLang === 'SP' ? 'Inicio' : kioskLang === 'FR' ? 'Accueil' : 'رجوع'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setKioskSubTab("intake")}
                  className={`flex-1 py-3 text-center uppercase tracking-wider font-bold text-[11px] rounded transition-all flex items-center justify-center gap-2 cursor-pointer ${kioskSubTab === "intake" ? "bg-indigo-600 text-white shadow" : "text-indigo-900 hover:bg-indigo-500/10"}`}
                >
                  <FileText size={14} />
                  <span>📝 {kioskLang === 'EN' ? 'New Neighbor Self-Registration' : kioskLang === 'SP' ? 'Auto-Registro de Nuevo Cliente' : kioskLang === 'FR' ? 'Auto-Inscription Nouveau Neighbor' : 'تسجيل ذاتي عميل جديد'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setKioskSubTab("queue");
                    setCheckInSuccessMsg("");
                  }}
                  className={`flex-1 py-3 text-center uppercase tracking-wider font-bold text-[11px] rounded transition-all flex items-center justify-center gap-2 cursor-pointer ${kioskSubTab === "queue" ? "bg-indigo-600 text-white shadow" : "text-indigo-900 hover:bg-indigo-500/10"}`}
                >
                  <Users size={14} />
                  <span>⭐ {kioskLang === 'EN' ? 'Check-In to Wait Line' : kioskLang === 'SP' ? 'Registrarse en Línea de Espera' : kioskLang === 'FR' ? "S'inscrire sur la File d'Attente" : 'تسجيل الدخول إلى طابور الانتظار'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setKioskSubTab("browse");
                    setKioskSearchQuery("");
                  }}
                  className={`flex-1 py-3 text-center uppercase tracking-wider font-bold text-[11px] rounded transition-all flex items-center justify-center gap-2 cursor-pointer ${kioskSubTab === "browse" ? "bg-indigo-600 text-white shadow" : "text-indigo-900 hover:bg-indigo-500/10"}`}
                >
                  <Search size={14} />
                  <span>🔍 {kioskLang === 'EN' ? 'Verify Case Status' : kioskLang === 'SP' ? 'Verificar Estado del Caso' : kioskLang === 'FR' ? 'Vérifier l\'État du Dossier' : 'التحقق من حالة القضية'}</span>
                </button>
              </div>
            )}

            {/* Central Work Grid */}
            <div className="flex-1 overflow-hidden flex flex-col max-w-5xl mx-auto w-full py-4 min-h-0">
              {kioskSelectedClientId ? (
                <div className="flex-1 overflow-hidden flex flex-col bg-white border border-indigo-200 rounded-lg shadow-sm">
                  {/* Warning strip explaining View Only */}
                  <div className="bg-amber-500/10 border-b border-amber-300 text-amber-900 px-6 py-2.5 flex items-center justify-between text-xs font-mono font-bold select-none shrink-0 rounded-t-lg">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck size={14} className="text-amber-600" />
                      {kioskLang === 'EN' ? 'STRICT PRIVATE SECURE VIEW-ONLY ACCESS' : kioskLang === 'SP' ? 'ACCESO ESTRICTAMENTE PRIVADO SÓLO LECTURA' : kioskLang === 'FR' ? 'ACCÈS PRIVÉ ET SÉCURISÉ EN LECTURE SEULE' : 'وصول خاص وآمن للقراءة فقط'}
                    </span>
                    <button 
                      type="button"
                      onClick={() => setKioskSelectedClientId(null)}
                      className="bg-indigo-900/10 border border-indigo-900/30 hover:bg-indigo-900 text-indigo-900 hover:text-white px-3.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded cursor-pointer transition-all"
                    >
                      ← {kioskLang === 'EN' ? 'Return' : kioskLang === 'SP' ? 'Regresar' : kioskLang === 'FR' ? 'Retour' : 'رجوع'}
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    <NeighborDetails 
                      neighborId={kioskSelectedClientId} 
                      userRole="viewer"
                      onBack={() => setKioskSelectedClientId(null)} 
                      onRefreshIntakes={fetchIntakesData}
                    />
                  </div>
                </div>
              ) : kioskSubTab === "language_select" ? (
                /* EXCLUSIVE CENTRAL FLAG & LANGUAGE PORTAL */
                <div className="flex-1 flex flex-col justify-center items-center w-full py-6 sm:py-10 max-w-3xl mx-auto px-4 font-sans text-center">
                  <div className="mb-8 space-y-4">
                    <div className="inline-flex p-4.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-full shadow-inner animate-bounce">
                      <Globe size={40} className="text-indigo-600" />
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-2xl sm:text-3xl font-serif italic text-indigo-950 font-extrabold tracking-tight">
                        Welcome • Bienvenido • Bienvenue • مرحباً بكم
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                        Please select your preferred language to continue:<br />
                        Por favor seleccione su idioma de preferencia para continuar:<br />
                        Veuillez choisir votre langue préférée pour continuer :<br />
                        يرجى تحديد لغتك المفضلة للمتابعة:
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full max-w-2xl">
                    {[
                      { code: 'EN', name: 'English', sub: 'USA / International', flag: '🇺🇸' },
                      { code: 'SP', name: 'Español', sub: 'América Latina / España', flag: '🇲🇽' },
                      { code: 'FR', name: 'Français', sub: 'Afrique / Europe / Canada', flag: '🇫🇷' },
                      { code: 'AR', name: 'العربية', sub: 'الشرق الأوسط / شمال أفريقيا', flag: '🇸🇦' },
                      { code: 'HT', name: 'Kreyòl Ayisyen', sub: 'Ayiti / Karayib', flag: '🇭🇹' }
                    ].map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        aria-label={`Select language: ${lang.name}`}
                        onClick={() => {
                          setKioskLang(lang.code as any);
                          setKioskSubTab("landing");
                        }}
                        className="kiosk-btn flex flex-col items-center justify-center p-4 sm:p-6 border-2 border-slate-200/80 hover:border-indigo-600 bg-white hover:bg-indigo-50/20 text-indigo-950 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow active:scale-98 select-none"
                      >
                        <span className="text-4xl mb-2 select-none">{lang.flag}</span>
                        <span className="font-extrabold text-sm tracking-wider uppercase">{lang.name}</span>
                        <span className="text-[10px] text-slate-400 mt-1">{lang.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

              ) : kioskSubTab === "services_selection" ? (
                /* MULTI-SELECT OPTION SCREEN FOR SERVICES */
                <div className="flex-1 flex flex-col justify-center items-center w-full py-6 sm:py-10 max-w-3xl mx-auto px-4 font-sans text-center">
                  <div className="mb-8 space-y-2">
                    <h2 className="text-xl sm:text-2xl font-serif italic text-indigo-950 font-extrabold leading-tight">
                      {serviceSelectionTranslations[kioskLang].heading}
                    </h2>
                    <p className="text-xs text-slate-500 max-w-lg mx-auto leading-normal">
                      {serviceSelectionTranslations[kioskLang].subheading}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mb-6">
                    {(kioskServiceCards.length > 0 ? kioskServiceCards : [
                      { id: 'legal-aid', label: serviceSelectionTranslations[kioskLang].legal, icon: '⚖️', color: 'indigo', active: true, order: 0, routesTo: 'legal', translations: {} },
                      { id: 'housing', label: serviceSelectionTranslations[kioskLang].housing, icon: '🏠', color: 'teal', active: true, order: 1, routesTo: 'social', translations: {} },
                      { id: 'social-services', label: serviceSelectionTranslations[kioskLang].social, icon: '🤝', color: 'emerald', active: true, order: 2, routesTo: 'social', translations: {} },
                      { id: 'english-lessons', label: serviceSelectionTranslations[kioskLang].english, icon: '🇬🇧', color: 'sky', active: true, order: 3, routesTo: 'english', translations: {} },
                      { id: 'other', label: serviceSelectionTranslations[kioskLang].other, icon: '🌟', color: 'purple', active: true, order: 4, routesTo: 'checkin', translations: {} }
                    ]).filter(c => c.active !== false).sort((a: any, b: any) => (a.order || 0) - (b.order || 0)).map((svc: any) => {
                      const isSelected = kioskSelectedServices.includes(svc.id);
                      return (
                        <button
                          key={svc.id}
                          role="checkbox"
                          aria-checked={isSelected}
                          aria-label={svc.label}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setKioskSelectedServices(kioskSelectedServices.filter(id => id !== svc.id));
                            } else {
                              setKioskSelectedServices([...kioskSelectedServices, svc.id]);
                            }
                          }}
                          className={`flex items-center gap-4 p-5 border-2 rounded-xl text-left transition-all cursor-pointer shadow-sm ${
                            isSelected 
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-500/25' 
                              : `bg-white text-slate-800 ${svc.color}`
                          }`}
                        >
                          <span className="text-3xl select-none">{svc.icon}</span>
                          <div className="flex-1">
                            <span className="font-extrabold text-xs uppercase tracking-wider block mb-0.5">{svc.label}</span>
                            <span className="text-xs text-slate-500 font-mono leading-snug">
                              {isSelected 
                                ? (kioskLang === 'EN' ? '✔ Selected' : kioskLang === 'SP' ? '✔ Seleccionado' : kioskLang === 'FR' ? '✔ Sélectionné' : '✔ تم الاختيار') 
                                : (kioskLang === 'EN' ? '+ Add service' : kioskLang === 'SP' ? '+ Añadir servicio' : kioskLang === 'FR' ? '+ Ajouter' : '+ إضافة')}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm font-mono text-center">
                    <button
                      type="button"
                      onClick={() => handleContinueFromServices()}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3.5 px-6 rounded-xl shadow-md transition-all uppercase tracking-wider text-xs cursor-pointer hover:shadow-lg active:scale-98"
                    >
                      {serviceSelectionTranslations[kioskLang].continueBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setKioskSubTab("landing");
                        setIsFirstTimeVis(null);
                      }}
                      className="border border-slate-300 text-slate-600 bg-white hover:bg-slate-50 font-bold py-3 px-4 rounded-xl transition-all uppercase text-[10px] cursor-pointer"
                    >
                      {kioskLang === 'EN' ? '← Back' : kioskLang === 'SP' ? '← Atrás' : kioskLang === 'FR' ? '← Retour' : kioskLang === 'HT' ? '← Retounen' : '← رجوع'}
                    </button>
                  </div>
                </div>

              ) : kioskSubTab === "social_intake" ? (
                /* SOCIAL SERVICES INTAKE FORM */
                <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full py-4 min-h-0 overflow-hidden">
                  {/* Safe space / confidentiality banner */}
                  <div className="mx-4 mb-4 p-4 bg-teal-50 border border-teal-200 rounded-xl text-sm text-teal-900 flex items-start gap-3" role="note">
                    <span className="text-xl shrink-0" aria-hidden="true">🛡️</span>
                    <div>
                      <p className="font-bold mb-0.5">
                        {kioskLang === 'EN' ? 'This is a safe space. All information is strictly confidential.' :
                         kioskLang === 'SP' ? 'Este es un espacio seguro. Toda información es estrictamente confidencial.' :
                         kioskLang === 'FR' ? 'C'est un espace sûr. Toutes les informations sont strictement confidentielles.' :
                         kioskLang === 'HT' ? 'Sa a se yon espas ki an sekirite. Tout enfòmasyon se konfidansyèl.' :
                         'هذا مكان آمن. جميع المعلومات سرية تماماً.'}
                      </p>
                      <p className="text-xs opacity-80">
                        {kioskLang === 'EN' ? 'No information you share here will be shared outside our team without your explicit consent.' :
                         kioskLang === 'SP' ? 'Ninguna información que comparta aquí se compartirá fuera de nuestro equipo sin su consentimiento explícito.' :
                         kioskLang === 'FR' ? 'Aucune information partagée ici ne sera communiquée en dehors de notre équipe sans votre consentement explicite.' :
                         kioskLang === 'HT' ? 'Pa gen enfòmasyon ou pataje la ki pral pataje andeyò ekip nou an san konsantman ou.' :
                         'لن تُشارك أي معلومات تقدمها هنا خارج فريقنا دون موافقتك الصريحة.'}
                      </p>
                    </div>
                  </div>
                  <form 
                    onSubmit={handleSubmitSocialIntake}
                    className="flex-1 flex flex-col bg-white border border-indigo-150 rounded-xl shadow-lg p-6 text-slate-800 w-full font-serif overflow-y-auto"
                  >
                    <div className="mb-6 border-b border-indigo-100 pb-4 text-center shrink-0">
                      <div className="inline-flex p-3 bg-teal-50 border border-teal-150 rounded-full text-teal-700 shadow-sm mb-2 select-none">
                        <Heart size={24} className="fill-current text-teal-600" />
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold italic text-slate-900 leading-tight">
                        {socialIntakeTranslation[kioskLang].title}
                      </h2>
                      <p className="text-[10px] uppercase font-bold tracking-widest text-teal-700 font-mono mt-1">
                        🛡️ {socialIntakeTranslation[kioskLang].subtitle}
                      </p>
                    </div>

                    <div className="space-y-4 text-xs font-mono flex-1">
                      {/* Full Name */}
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1.5">{socialIntakeTranslation[kioskLang].fullName} *</label>
                        <input 
                          type="text" 
                          required
                          value={socialFullName}
                          onChange={(e) => setSocialFullName(e.target.value)}
                          placeholder="e.g. Maria Hernandez Moro"
                          className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 focus:bg-white rounded-lg px-3 py-2 text-xs font-mono outline-none transition-all placeholder:opacity-50 text-slate-950"
                        />
                      </div>

                      {/* DOB & Phone */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1.5">{socialIntakeTranslation[kioskLang].dob}</label>
                          <input 
                            type="text"
                            value={socialDob}
                            onChange={(e) => setSocialDob(e.target.value)}
                            placeholder="e.g. 10/12/1994"
                            className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 focus:bg-white rounded-lg px-3 py-2 text-xs font-mono outline-none transition-all placeholder:opacity-50 text-slate-950"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1.5">{socialIntakeTranslation[kioskLang].phone} *</label>
                          <input 
                            type="tel"
                            required
                            value={socialPhone}
                            onChange={(e) => setSocialPhone(e.target.value)}
                            placeholder="e.g. 646-555-0199"
                            className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 focus:bg-white rounded-lg px-3 py-2 text-xs font-mono outline-none transition-all placeholder:opacity-50 text-slate-950"
                          />
                        </div>
                      </div>

                      {/* WhatsApp */}
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1.5">{socialIntakeTranslation[kioskLang].whatsapp}</label>
                        <input 
                          type="tel"
                          value={socialWhatsappPhone}
                          onChange={(e) => setSocialWhatsappPhone(e.target.value)}
                          placeholder="e.g. +58 412 5550199 (if different)"
                          className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 focus:bg-white rounded-lg px-3 py-2 text-xs font-mono outline-none transition-all placeholder:opacity-50 text-slate-950"
                        />
                      </div>

                      {/* Address & Emergency Info */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1.5">{socialIntakeTranslation[kioskLang].address}</label>
                          <input 
                            type="text"
                            value={socialCurrentAddress}
                            onChange={(e) => setSocialCurrentAddress(e.target.value)}
                            placeholder="e.g. Chelsea Plaza Shelter Hotel"
                            className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 focus:bg-white rounded-lg px-3 py-2 text-xs font-mono outline-none transition-all placeholder:opacity-50 text-slate-950"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1.5">{socialIntakeTranslation[kioskLang].emergency}</label>
                          <input 
                            type="text"
                            value={socialEmergencyContact}
                            onChange={(e) => setSocialEmergencyContact(e.target.value)}
                            placeholder="e.g. Jorge (Brother) - 646-555-0922"
                            className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 focus:bg-white rounded-lg px-3 py-2 text-xs font-mono outline-none transition-all placeholder:opacity-50 text-slate-950"
                          />
                        </div>
                      </div>

                      {/* Relationship Status Dropdown */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1.5">{socialIntakeTranslation[kioskLang].relationship}</label>
                          <select
                            value={socialRelationshipStatus}
                            onChange={(e) => setSocialRelationshipStatus(e.target.value)}
                            className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 focus:bg-white rounded-lg px-3 py-2 text-xs font-mono outline-none cursor-pointer text-slate-950"
                          >
                            <option value="single">{socialIntakeTranslation[kioskLang].dropdowns.single}</option>
                            <option value="married">{socialIntakeTranslation[kioskLang].dropdowns.married}</option>
                            <option value="divorced">{socialIntakeTranslation[kioskLang].dropdowns.divorced}</option>
                            <option value="separated">{socialIntakeTranslation[kioskLang].dropdowns.separated}</option>
                            <option value="seeing someone">{socialIntakeTranslation[kioskLang].dropdowns.seeingSomeone}</option>
                            <option value="don't want to say">{socialIntakeTranslation[kioskLang].dropdowns.dontWantToSay}</option>
                            <option value="other">{socialIntakeTranslation[kioskLang].dropdowns.other}</option>
                          </select>
                        </div>

                        {socialRelationshipStatus === 'other' && (
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1.5">{socialIntakeTranslation[kioskLang].specifyOther} *</label>
                            <input 
                              type="text"
                              value={socialOtherRelationship}
                              onChange={(e) => setSocialOtherRelationship(e.target.value)}
                              placeholder="Specify relation status"
                              className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 focus:bg-white rounded-lg px-3 py-2 text-xs font-mono outline-none transition-all text-slate-950"
                            />
                          </div>
                        )}
                      </div>

                      {/* How Can We Help Dropdown */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4">
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1.5">{socialIntakeTranslation[kioskLang].howHelp}</label>
                          <select
                            value={socialHelpCategory}
                            onChange={(e) => setSocialHelpCategory(e.target.value)}
                            className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 focus:bg-white rounded-lg px-3 py-2 text-xs font-mono outline-none cursor-pointer text-slate-950 block"
                          >
                            <option value="housing">{socialIntakeTranslation[kioskLang].dropdowns.helpList.housing}</option>
                            <option value="domestic-violence">{socialIntakeTranslation[kioskLang].dropdowns.helpList.violence}</option>
                            <option value="identity-documents">{socialIntakeTranslation[kioskLang].dropdowns.helpList.docs}</option>
                            <option value="other-docs">{socialIntakeTranslation[kioskLang].dropdowns.helpList.otherDocs}</option>
                            <option value="health-care">{socialIntakeTranslation[kioskLang].dropdowns.helpList.healthcare}</option>
                            <option value="food-security">{socialIntakeTranslation[kioskLang].dropdowns.helpList.pantries}</option>
                            <option value="employment">{socialIntakeTranslation[kioskLang].dropdowns.helpList.employment}</option>
                            <option value="other">{socialIntakeTranslation[kioskLang].dropdowns.helpList.other}</option>
                          </select>
                        </div>

                        {socialHelpCategory === 'other' && (
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1.5">{socialIntakeTranslation[kioskLang].specifyOther} *</label>
                            <input 
                              type="text"
                              value={socialOtherHelp}
                              onChange={(e) => setSocialOtherHelp(e.target.value)}
                              placeholder="Specify details"
                              className="w-full bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 focus:bg-white rounded-lg px-3 py-2 text-xs font-mono outline-none transition-all text-slate-950 block"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col sm:flex-row gap-3 pt-4 border-t border-indigo-120 shrink-0">
                      <button
                        type="submit"
                        className="flex-1 bg-teal-600 hover:bg-teal-750 text-white font-extrabold py-3.5 px-6 rounded-xl shadow-md transition-all text-center uppercase tracking-wider text-xs font-mono cursor-pointer"
                      >
                        {socialIntakeTranslation[kioskLang].submitBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          showConfirm(
                            kioskLang === 'EN' ? 'Cancel registration' : kioskLang === 'SP' ? 'Cancelar' : kioskLang === 'FR' ? 'Annuler' : 'إلغاء',
                            kioskLang === 'EN' ? 'Are you sure you want to cancel? Your information will not be saved.' : kioskLang === 'SP' ? '¿Seguro que desea cancelar? Su información no se guardará.' : kioskLang === 'FR' ? 'Voulez-vous annuler ? Vos informations ne seront pas enregistrées.' : 'هل أنت متأكد من الإلغاء؟ لن يتم حفظ معلوماتك.',
                            () => {
                            setKioskSubTab("landing");
                            setIsFirstTimeVis(null);
                          }
                        }}
                        className="border border-slate-300 text-slate-600 bg-white hover:bg-slate-50 font-bold py-3 px-4 rounded-xl transition-all uppercase text-[10px] font-mono cursor-pointer"
                      >
                        {kioskLang === 'EN' ? 'Cancel / Abandon' : kioskLang === 'SP' ? 'Cancelar / Abandonar' : kioskLang === 'FR' ? 'Abandonner' : 'إلغاء'}
                      </button>
                    </div>
                  </form>
                </div>

              ) : kioskSubTab === "landing" ? (
                /* EXTREMELY INTUITIVE FIRST-TIME VS FOLLOW-UP LANDING SCREEN */
                <div className="flex-1 flex flex-col justify-center items-center w-full py-6 sm:py-10 max-w-3xl mx-auto px-4 font-sans text-center">
                  <div className="mb-8 space-y-3">
                    <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                      <Heart size={28} className="fill-current text-indigo-100" />
                    </div>
                    <div className="space-y-1.5">
                      <h2 className="text-xl sm:text-2xl font-serif italic text-indigo-950 font-extrabold leading-tight">
                        {kioskLang === 'EN' ? 'Welcome to El Barrio Angels' :
                         kioskLang === 'SP' ? 'Bienvenido a Ángeles de El Barrio' :
                         kioskLang === 'FR' ? 'Bienvenue chez El Barrio Angels' :
                         'مرحباً بكم في ملائكة إل باريو'}
                      </h2>
                      <p className="text-xs text-slate-500 max-w-md mx-auto leading-normal">
                        {kioskLang === 'EN' ? 'Our secure center provides legal aid, social services support, and language classes. Let us know how we can guide you today.' :
                         kioskLang === 'SP' ? 'Nuestro centro brinda apoyo legal, referencias de asistencia social y clases de idiomas. Indíquenos cómo podemos ayudarle hoy.' :
                         kioskLang === 'FR' ? 'Notre centre propose une assistance juridique, un soutien social et des cours de langue. Dites-nous comment nous pouvons vous aider aujourd\'hui.' :
                         'يقدم مركزنا المساعدة القانونية، والدعم الاجتماعي، وحصص اللغات. أخبرنا كيف يمكننا مساعدتك اليوم.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:gap-5 w-full max-w-lg sm:max-w-2xl">
                    {/* BUTTON 1: FIRST-TIME VISITOR */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsFirstTimeVis(true);
                        setKioskSelectedServices([]);
                        setKioskSubTab("services_selection");
                      }}
                      className="group flex flex-col items-center justify-between p-6 border-2 border-indigo-200/80 hover:border-indigo-600 bg-white hover:bg-indigo-50/50 text-indigo-950 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow"
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-4xl mb-3 transform group-hover:scale-105 transition-transform">📝</span>
                        <h3 className="font-extrabold text-xs uppercase tracking-wider mb-2">
                          {kioskLang === 'EN' ? "First-Time Visitor" :
                           kioskLang === 'SP' ? "Primera Vez / Nuevo" :
                           kioskLang === 'FR' ? "Premier Visiteur" :
                           "زائر للمرة الأولى"}
                        </h3>
                        <p className="text-[10px] text-slate-500 leading-normal max-w-xs">
                          {kioskLang === 'EN' ? "I need to register for the first time and fill out the intake form." :
                           kioskLang === 'SP' ? "Necesito registrarme por primera vez y completar la solicitud de ingreso hoy." :
                           kioskLang === 'FR' ? "Je dois m'enregistrer et remplir le formulaire d'inscription pour la première fois." :
                           "أحتاج إلى التسجيل كعميل جديد وإكمال استمارة معلومات الدخول للمرة الأولى."}
                        </p>
                      </div>
                      <span className="mt-4 text-[9px] uppercase font-mono font-bold tracking-widest text-indigo-600 group-hover:underline font-bold">
                        {kioskLang === 'EN' ? "Go to Register →" :
                         kioskLang === 'SP' ? "Comenzar Registro →" :
                         kioskLang === 'FR' ? "S’enregistrer →" :
                         "ابدأ التسجيل ←"}
                      </span>
                    </button>

                    {/* BUTTON 2: FOLLOWING UP */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsFirstTimeVis(false);
                        setKioskSelectedServices([]);
                        setKioskSubTab("services_selection");
                      }}
                      className="group flex flex-col items-center justify-between p-6 border-2 border-slate-200 hover:border-indigo-600 bg-white hover:bg-slate-50 text-slate-800 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow"
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-4xl mb-3 transform group-hover:scale-105 transition-transform">📂</span>
                        <h3 className="font-extrabold text-xs uppercase tracking-wider text-indigo-950 mb-2">
                          {kioskLang === 'EN' ? "Following Up" :
                           kioskLang === 'SP' ? "Seguimiento / Retorno" :
                           kioskLang === 'FR' ? "Suivi / Retour" :
                           "متابعة / زائر مكرر"}
                        </h3>
                        <p className="text-[10px] text-slate-500 leading-normal max-w-xs">
                          {kioskLang === 'EN' ? "I already have registered before or need to check into today's wait line." :
                           kioskLang === 'SP' ? "Ya me he registrado antes o necesito anotarme en la línea de espera de hoy." :
                           kioskLang === 'FR' ? "Je me suis déjà enregistré avant ou je dois rejoindre la file d'attente." :
                           "لقد سجلت مسبقاً أو أريد الانضمام إلى طابور الانتظار اليوم."}
                        </p>
                      </div>
                      <span className="mt-4 text-[9px] uppercase font-mono font-bold tracking-widest text-indigo-600 group-hover:underline font-bold">
                        {kioskLang === 'EN' ? "See Options →" :
                         kioskLang === 'SP' ? "Ver Opciones →" :
                         kioskLang === 'FR' ? "Voir les Options →" :
                         "اختر المتابعة ←"}
                      </span>
                    </button>
                  </div>
                </div>
              ) : kioskSubTab === "follow_choice" ? (
                /* CHOOSE RETURN ACTIONS SCREEN */
                <div className="flex-1 flex flex-col justify-center items-center w-full py-6 sm:py-10 max-w-3xl mx-auto px-4 font-sans text-center">
                  <div className="mb-6 space-y-2">
                    <h2 className="text-xl font-serif italic text-indigo-950 font-extrabold pb-1">
                      {kioskLang === 'EN' ? 'Follow-Up Options' :
                       kioskLang === 'SP' ? 'Opciones de Seguimiento' :
                       kioskLang === 'FR' ? 'Options de Suivi' :
                       'خيارات المتابعة'}
                    </h2>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      {kioskLang === 'EN' ? 'Please select if you would like to join today’s lobby waitlist, or securely verify your existing case folder status.' :
                       kioskLang === 'SP' ? 'Por favor elija si desea unirse a la lista de espera de hoy, o verificar de forma segura el estado de su caso asistente.' :
                       kioskLang === 'FR' ? 'Veuillez choisir si vous souhaitez rejoindre la file d\'attente d\'aujourd\'hui, ou vérifier l\'état de votre dossier.' :
                       'يرجى الاختيار إذا كنت تريد الانضمام إلى قائمة الانتظار اليوم، أو التحقق من حالة الملف الخاص بك.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:gap-5 w-full max-w-lg sm:max-w-2xl">
                    {/* OPTION 1: QUEUE CHECK IN */}
                    <button
                      type="button"
                      onClick={() => {
                        setKioskSubTab("queue");
                        setCheckInSuccessMsg("");
                      }}
                      className="group flex flex-col items-center justify-between p-6 border-2 border-indigo-200/80 hover:border-indigo-600 bg-white hover:bg-indigo-50/50 text-indigo-950 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow"
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-3.5xl mb-3 transform group-hover:scale-105 transition-transform">⭐</span>
                        <h4 className="font-extrabold text-[11.5px] uppercase tracking-wide mb-1.5">
                          {kioskLang === 'EN' ? 'Check-In to Wait Line' :
                           kioskLang === 'SP' ? 'Registrarse en Línea de Espera' :
                           kioskLang === 'FR' ? 'Rejoindre la File d’Attente' :
                           'تسجيل الدخول لطابور الانتظار'}
                        </h4>
                        <p className="text-[9.5px] text-slate-500 leading-normal max-w-xs">
                          {kioskLang === 'EN' ? "Speak with an advocate today. Get added to the lobby wait list." :
                           kioskLang === 'SP' ? "Hable con un asesor hoy. Súmese a la lista de espera de hoy." :
                           kioskLang === 'FR' ? "Parlez à un conseiller aujourd'hui. S'inscrire sur la file d'attente." :
                           "تحدث مع أحد المستشارين اليوم. أضف اسمك لطابور الانتظار اليوم."}
                        </p>
                      </div>
                      <span className="mt-3 text-[8.5px] uppercase font-mono font-bold tracking-widest text-indigo-600">
                        {kioskLang === 'EN' ? 'Join Wait Line' :
                         kioskLang === 'SP' ? 'Unirse a la Fila' :
                         kioskLang === 'FR' ? 'Rejoindre la File' :
                         'انضم للطابور'} →
                      </span>
                    </button>

                    {/* OPTION 2: VERIFY FOLDER STATUS */}
                    <button
                      type="button"
                      onClick={() => {
                        setKioskSubTab("browse");
                        setKioskSearchQuery("");
                      }}
                      className="group flex flex-col items-center justify-between p-6 border-2 border-slate-200 hover:border-indigo-600 bg-white hover:bg-slate-50 text-indigo-950 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow"
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-3.5xl mb-3 transform group-hover:scale-105 transition-transform">🔍</span>
                        <h4 className="font-extrabold text-[11.5px] uppercase tracking-wide mb-1.5">
                          {kioskLang === 'EN' ? 'Verify Case Status' :
                           kioskLang === 'SP' ? 'Verificar Estado del Caso' :
                           kioskLang === 'FR' ? 'Vérifier l’État du Dossier' :
                           'التحقق من حالة القضية'}
                        </h4>
                        <p className="text-[9.5px] text-slate-500 leading-normal max-w-xs">
                          {kioskLang === 'EN' ? "Search state-department logs, official receipts, and task status." :
                           kioskLang === 'SP' ? "Busque registros del departamento de estado, recibos oficiales y tareas." :
                           kioskLang === 'FR' ? "Recherchez les pièces officielles, reçus d'aide, et état des dossiers." :
                           "البحث في ملفات المعاملات، الإيصالات الحكومية، وحالة المهام."}
                        </p>
                      </div>
                      <span className="mt-3 text-[8.5px] uppercase font-mono font-bold tracking-widest text-indigo-600">
                        {kioskLang === 'EN' ? 'Enter Case Trace' :
                         kioskLang === 'SP' ? 'Rastrear Caso' :
                         kioskLang === 'FR' ? 'Rechercher Dossier' :
                         'تتبع القضية'} →
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setKioskSubTab("landing");
                      setIsFirstTimeVis(null);
                    }}
                    className="mt-8 px-4 py-2 border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 text-[10px] uppercase font-bold tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer max-w-xs mx-auto"
                  >
                    <span>← {kioskLang === 'EN' ? 'Back / Start Over' : kioskLang === 'SP' ? 'Atrás / Reiniciar' : kioskLang === 'FR' ? 'Retour' : kioskLang === 'HT' ? 'Retounen' : 'رجوع'}</span>
                  </button>
                </div>
              ) : kioskSubTab === "intake" ? (
                /* INTAKE FORM VIEW */
                <div className="flex-1 overflow-y-auto flex flex-col items-center justify-start w-full py-2">
                  <div className="w-full max-w-4xl flex justify-start mb-3 px-4">
                    <button
                      type="button"
                      onClick={() => {
                        setKioskSubTab("landing");
                        setIsFirstTimeVis(null);
                      }}
                      className="text-[9.5px] uppercase font-mono font-bold text-indigo-950 flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100/70 border border-indigo-200 px-3.5 py-1.5 rounded"
                    >
                      <span>← {kioskLang === 'EN' ? 'Back to Welcome Screen' : kioskLang === 'SP' ? 'Volver al Inicio' : kioskLang === 'FR' ? 'Retour à l\'Accueil' : kioskLang === 'HT' ? 'Retounen nan Ekran Byenveni' : 'الرجوع للرئيسية'}</span>
                    </button>
                  </div>
                  <IntakeForm 
                    isGuest={true}
                    gLang={kioskLang}
                    setGLang={setKioskLang}
                    onClose={() => {
                      showConfirm(
                      kioskLang === 'EN' ? 'Exit form' : kioskLang === 'SP' ? 'Salir del formulario' : 'Quitter',
                      kioskLang === 'EN' ? 'Your progress will not be saved. Exit anyway?' : kioskLang === 'SP' ? 'Su progreso no se guardará. ¿Salir de todas formas?' : 'Votre progression ne sera pas sauvegardée. Quitter quand même?',
                      () => {
                        setKioskSubTab("landing");
                        setIsFirstTimeVis(null);
                      }
                    }}
                    onSuccess={() => {
                      if (kioskSelectedServices.includes('social-services')) {
                        info(kioskLang === 'EN' ? "Legal intake done. Please also complete the social services form." : kioskLang === 'SP' ? "Formulario legal completo. Complete también el formulario social." : kioskLang === 'FR' ? "Formulaire juridique terminé. Remplissez aussi le formulaire social." : kioskLang === 'HT' ? "Fòm legal fini. Tanpri ranpli fòm sèvis sosyal la tou." : "اكتمل النموذج القانوني. يرجى ملء النموذج الاجتماعي أيضاً.");
                        setKioskSubTab("social_intake");
                      } else {
                        let successMsg = "";
                        if (kioskSelectedServices.includes('english-lessons')) {
                          successMsg = kioskLang === 'EN' ? "You are checked-in and someone will be with you shortly." :
                                       kioskLang === 'SP' ? "Está registrado y alguien estará con usted en breve." :
                                       kioskLang === 'FR' ? "Vous êtes enregistré et quelqu'un sera avec vous sous peu." :
                                       "تم تسجيل دخولك بنجاح، وسيكون شخص ما معك قريباً.";
                        } else {
                          successMsg = kioskLang === 'EN' ? "Your self-registration form has been received! A staff advocate will assist you shortly." : 
                                       kioskLang === 'SP' ? "¡Su formulario de registro ha sido recibido! Un asesor de personal le atenderá en breve." :
                                       kioskLang === 'FR' ? "Votre formulaire d'inscription a été reçu! Un membre de l'équipe vous assistera sous peu." :
                                       "تم استلام نموذج التسجيل الخاص بك! سيتواصل معك أحد المدافعين عن طاقم العمل قريباً.";
                        }
                        success(successMsg);
                        setKioskSubTab("landing");
                        setIsFirstTimeVis(null);
                      }
                      fetchIntakesData();
                    }}
                  />
                </div>
              ) : kioskSubTab === "merged_intake" ? (
                /* MERGED INTAKE FORM VIEW */
                <div className="flex-1 overflow-y-auto flex flex-col items-center justify-start w-full py-2">
                  <div className="w-full max-w-4xl flex justify-start mb-3 px-4">
                    <button
                      type="button"
                      onClick={() => {
                        setKioskSubTab("landing");
                        setIsFirstTimeVis(null);
                      }}
                      className="text-[9.5px] uppercase font-mono font-bold text-indigo-950 flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100/70 border border-indigo-200 px-3.5 py-1.5 rounded"
                    >
                      <span>← {kioskLang === 'EN' ? 'Back to Welcome Screen' : kioskLang === 'SP' ? 'Volver al Inicio' : kioskLang === 'FR' ? 'Retour à l\'Accueil' : kioskLang === 'HT' ? 'Retounen nan Ekran Byenveni' : 'الرجوع للرئيسية'}</span>
                    </button>
                  </div>
                  <MergedIntakeForm 
                    isGuest={true}
                    gLang={kioskLang as any}
                    setGLang={setKioskLang as any}
                    onClose={() => {
                      showConfirm(
                      kioskLang === 'EN' ? 'Exit form' : kioskLang === 'SP' ? 'Salir del formulario' : 'Quitter',
                      kioskLang === 'EN' ? 'Your progress will not be saved. Exit anyway?' : kioskLang === 'SP' ? 'Su progreso no se guardará. ¿Salir de todas formas?' : 'Votre progression ne sera pas sauvegardée. Quitter quand même?',
                      () => {
                        setKioskSubTab("landing");
                        setIsFirstTimeVis(null);
                      }
                    }}
                    onSuccess={() => {
                      let successMsg = "";
                      if (kioskSelectedServices.includes('english-lessons')) {
                        successMsg = kioskLang === 'EN' ? "Unified Intake completed! You are checked-in and someone will be with you shortly." :
                                     kioskLang === 'SP' ? "¡Formulario unificado completado! Está registrado y alguien estará con usted en breve." :
                                     "Merged Intake Completed successfully! You are checked-in.";
                      } else {
                        successMsg = kioskLang === 'EN' ? "Your merged self-registration form has been received! A staff advocate will assist you shortly." : 
                                     kioskLang === 'SP' ? "¡Se ha recibido su formulario consolidado! Un asesor de nuestro personal le asistirá en breve." :
                                     "Your merged intake has been received. Someone will be with you shortly.";
                      }
                      success(successMsg);
                      setKioskSubTab("landing");
                      setIsFirstTimeVis(null);
                      fetchIntakesData();
                    }}
                  />
                </div>
              ) : kioskSubTab === "queue" ? (
                /* CHECK-IN WAIT LINE QUEUE VIEW WITH FIRST-TIME CHECKS, GOVERNMENT-ID DICTIONARIES & CONFIDENTIAL REVIEW CHANNELS */
                <div className="flex-1 flex flex-col bg-white border border-indigo-100 rounded-lg shadow-sm p-6 text-slate-900 max-w-xl mx-auto w-full font-mono overflow-y-auto">
                  {isFirstTimeVis === null ? (
                    /* FIRST-TIME ENTRANCE HANDSHAKE PANEL */
                    <div className="flex-1 flex flex-col justify-center py-6 text-center space-y-6 font-sans">
                      <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-indigo-700 text-white rounded-full flex items-center justify-center mx-auto mb-2 shadow-md">
                        <Users size={28} />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-serif italic text-indigo-950 font-extrabold leading-snug px-3">
                          {queueDictionary[kioskLang].firstTimeQuestion}
                        </h3>
                        <p className="text-[11px] text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed px-4">
                          {kioskLang === 'EN' ? "Our staff provides legal aid, social services support, and English classes. Select below to check in." :
                           kioskLang === 'SP' ? "Ángeles de El Barrio brinda ayuda legal, referencias a servicios sociales y clases de inglés. Seleccione abajo:" :
                           kioskLang === 'FR' ? "Notre équipe fournit une assistance juridique, un soutien social et des cours d'anglais. Sélectionnez ci-dessous :" :
                           "يقدم موظفونا المساعدات القانونية، والخدمات الاجتماعية، وحصص اللغة الإنجليزية. اختر أدناه لتسجيل الدخول:"}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 max-w-md mx-auto w-full px-4">
                        <button
                          type="button"
                          onClick={() => {
                            setIsFirstTimeVis(true);
                            setKioskSubTab("intake");
                          }}
                          className="flex flex-col items-center justify-center p-5 border-2 border-indigo-200/80 hover:border-indigo-600 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-950 font-extrabold uppercase rounded-xl text-[10.5px] leading-normal transition-all cursor-pointer shadow-sm hover:shadow"
                        >
                          <span className="text-xl mb-1.5 font-sans">📝</span>
                          {queueDictionary[kioskLang].firstTimeYes}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsFirstTimeVis(false);
                            setReviewActive(false);
                          }}
                          className="flex flex-col items-center justify-center p-5 border-2 border-slate-200 hover:border-indigo-600 bg-slate-50/60 hover:bg-slate-50 text-slate-800 font-extrabold uppercase rounded-xl text-[10.5px] leading-normal transition-all cursor-pointer shadow-sm hover:shadow"
                        >
                          <span className="text-xl mb-1.5 font-sans">⚡</span>
                          {queueDictionary[kioskLang].firstTimeNo}
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* VERIFIED SUBMISSION ENGINE & PREVIEW STEP */
                    <>
                      <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                        <h3 className="text-sm font-serif font-bold italic flex items-center gap-2 text-indigo-950">
                          <Users size={18} className="text-indigo-600" />
                          {queueDictionary[kioskLang].firstTimeHeading}
                        </h3>
                        <button
                          onClick={() => {
                            setIsFirstTimeVis(null);
                            setReviewActive(false);
                          }}
                          className="text-[9px] uppercase font-bold text-indigo-800 border border-indigo-100 rounded px-2 py-0.5 hover:bg-indigo-50"
                        >
                          ← {kioskLang === 'EN' ? 'Change Option' : 'Cambiar'}
                        </button>
                      </div>

                      {checkInSuccessMsg ? (
                        <div className="mt-6 p-6 border border-emerald-300 bg-emerald-500/10 rounded text-center space-y-4">
                          <p className="text-[12.5px] font-sans font-bold text-emerald-950 leading-relaxed">
                            {checkInSuccessMsg}
                          </p>
                          <button 
                            onClick={() => {
                              setCheckInSuccessMsg("");
                              setKioskCheckInName("");
                              setKioskCheckInPhone("");
                              setKioskCheckInANumber("");
                              setKioskCheckInEmail("");
                              setKioskCheckInService("");
                              setIsFirstTimeVis(null);
                              setReviewActive(false);
                            }}
                            className="px-4 py-2 border border-emerald-500 bg-emerald-500 hover:bg-emerald-600 text-white text-[10.5px] font-bold uppercase rounded transition-all max-w-xs mx-auto block cursor-pointer"
                          >
                            {queueDictionary[kioskLang].anotherCheckIn}
                          </button>
                        </div>
                      ) : reviewActive ? (
                        /* SECURE FINAL VERIFICATION REVIEW BOARD */
                        <div className="mt-6 space-y-5">
                          <div className="border border-indigo-150 p-5 bg-indigo-50/40 rounded-lg">
                            <h4 className="font-extrabold text-[11px] uppercase tracking-wide text-indigo-950 flex items-center gap-1.5 border-b border-indigo-100 pb-2">
                              🛡️ {queueDictionary[kioskLang].reviewTitle}
                            </h4>
                            <p className="text-[10px] text-zinc-500 leading-normal mt-1.5 font-sans">
                              {queueDictionary[kioskLang].reviewSub}
                            </p>

                            <div className="mt-4 space-y-3.5 text-xs divide-y divide-zinc-100 font-sans">
                              <div className="pt-3 flex justify-between items-start gap-4">
                                <span className="font-extrabold uppercase opacity-55 text-[8.5px] pt-0.5">{queueDictionary[kioskLang].nameLabelEnglish}:</span>
                                <span className="font-mono text-zinc-900 uppercase font-extrabold text-right border-b border-zinc-200 pb-0.5">{kioskCheckInName}</span>
                              </div>
                              <div className="pt-3 flex justify-between items-center gap-4">
                                <span className="font-extrabold uppercase opacity-55 text-[8.5px]">{queueDictionary[kioskLang].phoneLabel}:</span>
                                <span className="font-mono text-zinc-800 text-right font-bold">{kioskCheckInPhone}</span>
                              </div>
                              <div className="pt-3 flex justify-between items-center gap-4">
                                <span className="font-extrabold uppercase opacity-55 text-[8.5px]">{queueDictionary[kioskLang].aLabel}:</span>
                                <span className="font-mono text-zinc-800 text-right font-bold">{kioskCheckInANumber || "N/A / Ninguno"}</span>
                              </div>
                              <div className="pt-3 flex justify-between items-center gap-4">
                                <span className="font-extrabold uppercase opacity-55 text-[8.5px]">{queueDictionary[kioskLang].emailLabel}:</span>
                                <span className="font-mono text-zinc-850 text-right font-bold">{kioskCheckInEmail || "N/A / Ninguno"}</span>
                              </div>
                              <div className="pt-3 flex justify-between items-center gap-4 font-bold text-indigo-900 leading-normal">
                                <span className="font-extrabold uppercase text-[8.5px] text-indigo-950">{queueDictionary[kioskLang].serviceLabel}:</span>
                                <span className="font-mono text-right uppercase bg-indigo-100/50 border border-indigo-200 rounded px-2 py-0.5 text-[9px]">{kioskCheckInService || "other / general"}</span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <button
                              type="button"
                              onClick={() => setReviewActive(false)}
                              className="py-3 border-2 border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold uppercase rounded-lg text-[10.5px] transition-all cursor-pointer shadow-sm text-center"
                            >
                              {queueDictionary[kioskLang].editBtn}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleKioskCheckIn()}
                              className="py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase rounded-lg text-[10.5px] tracking-wider transition-all cursor-pointer shadow-sm text-center"
                            >
                              {queueDictionary[kioskLang].confirmSubmitBtn}
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* INPUT COLLECTION FORM */
                        <form 
                          onSubmit={(ev) => {
                            ev.preventDefault();
                            setReviewActive(true);
                          }} 
                          lang={kioskLang.toLowerCase()}
                          className="mt-6 space-y-4.5 text-xs"
                        >
                          <div className="space-y-1.5 relative group">
                            <div className="flex items-center justify-between gap-2">
                              <label className="block text-[9px] uppercase font-bold text-slate-700">{queueDictionary[kioskLang].nameLabelEnglish} *</label>
                              <div className="relative inline-block">
                                <span className="text-indigo-600 hover:text-indigo-900 cursor-help flex items-center gap-1 text-[9px] bg-indigo-50 border border-indigo-100 rounded-full px-2 py-0.5 select-none font-sans font-bold">
                                  💡 {kioskLang === 'EN' ? 'Why English?' : '¿Por qué inglés?'}
                                </span>
                                <div className="absolute z-10 hidden group-hover:block md:w-72 w-56 p-3 bg-slate-950 text-white text-[10px] rounded-md shadow-xl right-0 top-6 leading-relaxed font-sans font-normal border border-slate-700">
                                  <p>{queueDictionary[kioskLang].nameHoverTooltip}</p>
                                  <div className="absolute top-0 right-4 transform -translate-y-2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-b-8 border-b-slate-950"></div>
                                </div>
                              </div>
                            </div>
                            <input 
                              type="text"
                              required
                              lang={kioskLang.toLowerCase()}
                              placeholder={queueDictionary[kioskLang].namePlaceholder}
                              value={kioskCheckInName}
                              onChange={(e) => setKioskCheckInName(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-xs font-mono outline-none focus:border-indigo-500 rounded"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="block text-[9px] uppercase font-bold text-slate-700">{queueDictionary[kioskLang].phoneLabel} *</label>
                              <input 
                                type="tel"
                                required
                                lang={kioskLang.toLowerCase()}
                                placeholder={queueDictionary[kioskLang].phonePlaceholder}
                                value={kioskCheckInPhone}
                                onChange={(e) => setKioskCheckInPhone(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-xs font-mono outline-none focus:border-indigo-500 rounded"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-1.5">
                                <label
                                  htmlFor="kiosk-anumber"
                                  className="block text-xs uppercase font-bold text-slate-700"
                                >
                                  {queueDictionary[kioskLang].aLabel}
                                </label>
                                <span
                                  className="text-[10px] text-slate-400 font-normal normal-case"
                                  title={
                                    kioskLang === 'EN' ? 'Optional. Providing your A-Number helps us find your existing file and avoid mix-ups with neighbors who share a similar name.' :
                                    kioskLang === 'SP' ? 'Opcional. Su Número-A nos ayuda a encontrar su expediente existente y evitar confusiones con vecinos de nombre similar.' :
                                    kioskLang === 'FR' ? 'Facultatif. Votre numéro A nous aide à retrouver votre dossier et à éviter les confusions.' :
                                    kioskLang === 'HT' ? 'Opsyonèl. Nimewo-A ou ede nou jwenn dosye ou epi evite konfizyon.' :
                                    'اختياري. يساعدنا رقم A في العثور على ملفك وتجنب الخلط مع الجيران ذوي الأسماء المتشابهة.'
                                  }
                                >
                                  {kioskLang === 'EN' ? '(optional — helps match your file)' :
                                   kioskLang === 'SP' ? '(opcional — ayuda a ubicar su expediente)' :
                                   kioskLang === 'FR' ? '(facultatif — aide à retrouver votre dossier)' :
                                   kioskLang === 'HT' ? '(opsyonèl — ede jwenn dosye ou)' :
                                   '(اختياري — يساعد في تحديد ملفك)'}
                                </span>
                              </div>
                              <input
                                id="kiosk-anumber"
                                type="text"
                                inputMode="numeric"
                                lang={kioskLang.toLowerCase()}
                                placeholder={queueDictionary[kioskLang].aPlaceholder}
                                value={kioskCheckInANumber}
                                onChange={(e) => setKioskCheckInANumber(e.target.value)}
                                aria-label={queueDictionary[kioskLang].aLabel}
                                aria-describedby="kiosk-anumber-hint"
                                className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-indigo-500 rounded"
                              />
                              <p id="kiosk-anumber-hint" className="text-xs text-slate-400 leading-snug">
                                {kioskLang === 'EN' ? 'Format: A000-000-000. Leave blank if you do not have one.' :
                                 kioskLang === 'SP' ? 'Formato: A000-000-000. Déjelo en blanco si no lo tiene.' :
                                 kioskLang === 'FR' ? 'Format: A000-000-000. Laissez vide si vous n'en avez pas.' :
                                 kioskLang === 'HT' ? 'Fòma: A000-000-000. Kite vid si ou pa genyen.' :
                                 'الشكل: A000-000-000. اتركه فارغاً إن لم يكن لديك رقم.'}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="block text-[9px] uppercase font-bold text-slate-700">{queueDictionary[kioskLang].emailLabel}</label>
                            <input 
                              type="email"
                              lang={kioskLang.toLowerCase()}
                              placeholder={queueDictionary[kioskLang].emailPlaceholder}
                              value={kioskCheckInEmail}
                              onChange={(e) => setKioskCheckInEmail(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-xs font-mono outline-none focus:border-indigo-500 rounded"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="block text-[9px] uppercase font-bold text-slate-700">{queueDictionary[kioskLang].serviceLabel}</label>
                            <select 
                              value={kioskCheckInService}
                              onChange={(e) => setKioskCheckInService(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-xs outline-none focus:border-indigo-500 rounded font-bold uppercase cursor-pointer"
                            >
                              <option value="">{queueDictionary[kioskLang].serviceChoose}</option>
                              {(Array.isArray(customCategories) ? customCategories : []).map((cat: string) => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                            </select>
                          </div>

                          <div className="pt-3">
                            <button 
                              type="submit"
                              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase tracking-wider rounded select-none shadow hover:shadow-md transition-all cursor-pointer text-center text-[11px]"
                            >
                              {queueDictionary[kioskLang].submitBtn}
                            </button>
                          </div>
                        </form>
                      )}
                    </>
                  )}
                </div>
              ) : (
                /* BROWSE NEIGHBORS VIEW WITH ADVANCED TOKEN-BASED FILTER */
                <div className="flex-1 flex flex-col bg-white border border-indigo-100 rounded-lg shadow-sm overflow-hidden p-6 text-slate-900">
                  {/* Search bar */}
                  <div className="mb-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4 text-slate-500" />
                      <input 
                        type="text"
                        placeholder={
                          kioskLang === 'EN' ? "Search folders by first name, last name, full name, A-number..." :
                          kioskLang === 'SP' ? "Buscar carpetas por nombre, apellido, número de A..." :
                          kioskLang === 'FR' ? "Rechercher par prénom, nom de famille, numéro de A..." :
                          "البحث في المجلدات بالاسم الأول ، اسم العائلة ، رقم A..."
                        }
                        value={kioskSearchQuery}
                        onChange={(e) => setKioskSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 font-mono text-xs outline-none focus:border-indigo-500 rounded"
                      />
                    </div>
                  </div>

                  {/* Neighbors list */}
                  <div className="flex-1 overflow-y-auto divide-y divide-slate-150">
                    {neighbors
                      .filter(c => {
                        const q = kioskSearchQuery.toLowerCase().replace(/[,.]/g, ' ').trim();
                        if (!q) return true;
                        
                        // Supports first name, last name split matches or exact matches
                        const nameMatches = c.fullName.toLowerCase().includes(q) || 
                          c.fullName.toLowerCase().split(' ').some(part => q.split(' ').includes(part));
                        
                        const aNumberMatches = c.aNumber && c.aNumber.toLowerCase().replace(/[-]/g, '').includes(q.replace(/[-]/g, ''));
                        const idMatches = c.id.toLowerCase().includes(q);
                        const originMatches = c.countryOfOrigin && c.countryOfOrigin.toLowerCase().includes(q);
                        
                        return nameMatches || aNumberMatches || idMatches || originMatches;
                      })
                      .map(neighbor => (
                        <div 
                          key={neighbor.id}
                          onClick={() => handleKioskClientClick(neighbor)}
                          className="p-4 flex items-center justify-between hover:bg-indigo-50/40 rounded transition-all cursor-pointer font-mono group"
                        >
                          <div className="space-y-1">
                            <h4 className="font-bold text-slate-900 group-hover:text-indigo-900 text-xs uppercase flex items-center gap-1.5">
                              <span>{neighbor.fullName}</span>
                              <span className="text-[9px] px-1.5 py-0.2 bg-slate-100 text-slate-600 border border-slate-200 font-bold rounded font-mono">
                                {neighbor.aNumber || "A-Number Pending"}
                              </span>
                            </h4>
                            <div className="flex items-center gap-4 text-[9.5px] opacity-60">
                              <span>Origin: <b className="font-bold">{neighbor.countryOfOrigin || "N/A"}</b></span>
                              <span>Case ID: <b>{neighbor.id}</b></span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className={`text-[8.5px] font-bold uppercase px-2 py-0.5 border rounded font-mono ${
                              neighbor.status === "open" ? "bg-green-100 text-green-800 border-green-200" :
                              neighbor.status === "pending" ? "bg-amber-100 text-amber-805 border-amber-200" :
                              "bg-slate-100 text-slate-600 border-slate-200"
                            }`}>
                              {neighbor.status}
                            </span>
                            <button type="button" className="text-[9.5px] uppercase font-bold text-indigo-700 underline group-hover:no-underline font-mono">
                              View File →
                            </button>
                          </div>
                        </div>
                      ))}

                    {neighbors.filter(c => {
                      const q = kioskSearchQuery.toLowerCase().replace(/[,.]/g, ' ').trim();
                      if (!q) return true;
                      const nameMatches = c.fullName.toLowerCase().includes(q) || 
                        c.fullName.toLowerCase().split(' ').some(part => q.split(' ').includes(part));
                      const aNumberMatches = c.aNumber && c.aNumber.toLowerCase().replace(/[-]/g, '').includes(q.replace(/[-]/g, ''));
                      const idMatches = c.id.toLowerCase().includes(q);
                      const originMatches = c.countryOfOrigin && c.countryOfOrigin.toLowerCase().includes(q);
                      return nameMatches || aNumberMatches || idMatches || originMatches;
                    }).length === 0 && (
                      <div className="p-12 text-center opacity-50 font-mono text-xs italic space-y-2">
                        <AlertCircle className="w-8 h-8 mx-auto text-slate-400" />
                        <p>No matching neighbor record found.</p>
                        <p className="text-[10px] text-slate-500 font-sans not-italic">Please ensure spelling is correct or speak to an advocate at the front desk for updates.</p>
                      </div>
                    )}
                  </div>

                  {/* ZERO-LEAK ACCESS CONTROL REQUEST POPUP MODAL */}
                  {kioskTargetClient && !kioskSelectedClientId && (
                    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                      <div className="bg-white rounded-lg shadow-xl border border-indigo-200 max-w-md w-full p-6 space-y-4 text-slate-800">
                        <div className="flex items-center justify-between border-b pb-2">
                          <h4 className="font-serif italic font-bold text-sm text-indigo-950 uppercase flex items-center gap-1.5">
                            <ShieldCheck size={16} className="text-indigo-600 animate-pulse" />
                            <span>Zero-Leak Security Clearance</span>
                          </h4>
                          <button 
                            onClick={() => { setKioskTargetClient(null); setKioskStatusInfo(null); }}
                            className="text-slate-400 hover:text-slate-600 text-xs font-bold uppercase font-mono cursor-pointer"
                          >
                            Close
                          </button>
                        </div>

                        <div className="text-xs space-y-2">
                          <p className="font-sans">
                            You are trying to unlock the confidential file for neighbor <strong className="uppercase">{kioskTargetClient.fullName}</strong>. 
                          </p>
                          <p className="font-mono text-[10px] opacity-75">
                            To protect sanctuary security, you must select an on-duty volunteer or staff advocate to request instant look up authorization.
                          </p>
                        </div>

                        {(!kioskStatusInfo || kioskStatusInfo.status === 'none') ? (
                          <div className="space-y-3 pt-2">
                            <div>
                              <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1">Select Available Advocate on Duty</label>
                              <select 
                                value={selectedVolunteerId} 
                                onChange={(e) => setSelectedVolunteerId(e.target.value)}
                                className="w-full border p-2 bg-slate-50 font-mono text-[11px] rounded"
                              >
                                {(Array.isArray(volunteers) ? volunteers : []).map((v: any) => (
                                  <option key={v.id} value={v.id}>{v.name} ({v.role})</option>
                                ))}
                              </select>
                            </div>
                            <button
                              type="button"
                              onClick={handleRequestKioskAccess}
                              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-center uppercase font-bold text-[10px] tracking-wide rounded shadow cursor-pointer"
                            >
                              Request Access Clearance
                            </button>
                          </div>
                        ) : kioskStatusInfo.status === 'pending' ? (
                          <div className="bg-indigo-50 border border-indigo-200 p-4 rounded text-center space-y-3">
                            <div className="flex items-center justify-center gap-2">
                              <span className="w-3 h-3 rounded-full bg-amber-500 animate-ping" />
                              <span className="text-[10px] font-mono leading-relaxed text-indigo-950 font-bold">SENT</span>
                            </div>
                            <p className="text-[10px] font-mono leading-relaxed text-indigo-950">
                              🔒 Request sent to <strong>{kioskStatusInfo.volunteerName}</strong>.<br />
                              Please wait while they verify your credentials in their office...
                            </p>
                            <div className="flex items-center justify-center gap-1.5 text-[9px] text-indigo-500 font-mono italic">
                              <span className="animate-spin">⏳</span> Polling for real-time clearance...
                            </div>
                          </div>
                        ) : kioskStatusInfo.status === 'denied' ? (
                          <div className="bg-red-50 border border-red-200 p-4 rounded text-center space-y-2">
                            <p className="text-[10px] font-mono text-red-900 leading-relaxed">
                              ❌ Clearance request was <strong>DECLINED</strong> by <strong>{kioskStatusInfo.volunteerName}</strong>. 
                              For privacy and sanctuary safety, access has been restricted. Please consult the front desk.
                            </p>
                            <button
                              type="button"
                              onClick={() => { setKioskStatusInfo(null); }}
                              className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-950 font-mono uppercase font-bold text-[9px] rounded cursor-pointer"
                            >
                              Try Again
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer comforting prompt (empathetic clinic details) */}
            <div className="max-w-5xl mx-auto w-full text-center border-t border-indigo-200/40 pt-4 pb-2 text-[11px] font-serif italic text-indigo-900 opacity-80 select-none">
              "Any information you share with us is strictly confidential and protected. You are welcome here."
            </div>
          </div>
        )}
      </AnimatePresence>


      {/* ── Bottom tab bar (phone/tablet only, hidden on desktop via CSS) ── */}
      <nav className="bottom-tab-bar" aria-label="Main navigation">
        {[
          { id: 'neighbors',         icon: <Users size={20} aria-hidden="true" />,       label: 'Cases'    },
          { id: 'social-services', icon: <Heart size={20} aria-hidden="true" />,       label: 'Social'   },
          { id: 'folderIndex',     icon: <FolderOpen size={20} aria-hidden="true" />,  label: 'Drive'    },
          { id: 'collaboration',   icon: <Globe size={20} aria-hidden="true" />,       label: 'Team'     },
          { id: 'settings',        icon: <SettingsIcon size={20} aria-hidden="true" />,label: 'Settings' },
          { id: 'reports',          icon: <BarChart2 size={20} aria-hidden="true" />,   label: 'Reports'  },
          { id: 'attendance',       icon: <Users size={20} aria-hidden="true" />,        label: 'Sessions' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => mobileNav(tab.id)}
            aria-current={activeTab === tab.id ? 'page' : undefined}
            className={`bottom-tab-item ${activeTab === tab.id ? 'active' : ''}`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      <IntegrationsPanel 
        isOpen={isIntegrationsOpen} 
        onClose={() => setIsIntegrationsOpen(false)} 
        userRole={userRole}
      />

    </div>
  );
}

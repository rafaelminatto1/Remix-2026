import {
  Activity,
  AlertCircle,
  TriangleAlert as AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  BarChart3,
  Bell,
  Bold,
  BookOpen,
  Bot,
  Box,
  BrainCircuit,
  Cake,
  Calculator,
  Calendar,
  CalendarOff,
  Camera,
  Check,
  CheckCheck,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  Download,
  Dumbbell,
  ExternalLink,
  File,
  FileText,
  Filter,
  Globe,
  Grid,
  GripVertical,
  HelpCircle,
  History,
  Home,
  Italic,
  Landmark,
  Layers,
  LayoutDashboard,
  Link,
  List,
  ListOrdered,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Medal,
  Menu,
  MessageCircle,
  Mic,
  Moon,
  Package,
  Pencil,
  PenTool,
  Phone,
  Play,
  Plus,
  Printer,
  RefreshCw,
  Ruler,
  ScanEye,
  Scissors,
  Search,
  Send,
  Settings,
  Shield,
  Smartphone,
  Smile,
  Sparkles,
  Star,
  Stethoscope,
  Sun,
  Tags,
  Target,
  Trash2 as Trash,
  TrendingDown,
  TrendingUp,
  Trophy,
  Truck,
  Underline,
  Undo,
  UploadCloud,
  User,
  UserMinus,
  UserPlus,
  Users,
  Video,
  Wallet,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

// Re-export as original names to maintain compatibility
export {
  Activity as ActivityIcon,
  AlertCircle as AlertCircleIcon,
  AlertTriangle as AlertTriangleIcon,
  ArrowLeft as ArrowLeftIcon,
  ArrowLeftRight as CompareIcon,
  BarChart3 as BarChartIcon,
  Bell as BellIcon,
  Bold as BoldIcon,
  BookOpen as BookOpenIcon,
  Bot as BotIcon,
  Box as BoxIcon,
  BrainCircuit as BrainCircuitIcon,
  Cake as CakeIcon,
  Calculator as CalculatorIcon,
  Calendar as CalendarIcon,
  CalendarOff as CalendarOffIcon,
  Camera as CameraIcon,
  Check as CheckIcon,
  CheckCheck as CheckCheckIcon,
  CheckCircle as CheckCircleIcon,
  ChevronDown as ChevronDownIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ChevronUp as ChevronUpIcon,
  ClipboardList as ClipboardListIcon,
  Clock as ClockIcon,
  Copy as CopyIcon,
  CreditCard as CreditCardIcon,
  DollarSign as DollarSignIcon,
  Download as DownloadIcon,
  Dumbbell as DumbbellIcon,
  ExternalLink as ExternalLinkIcon,
  File as FileIcon,
  FileText as FileTextIcon,
  Filter as FilterIcon,
  Globe as GlobeIcon,
  Grid as GridIcon,
  GripVertical as GripVerticalIcon,
  HelpCircle as HelpCircleIcon,
  History as HistoryIcon,
  Home as HomeIcon,
  Italic as ItalicIcon,
  Landmark as LandmarkIcon,
  Layers as LayersIcon,
  LayoutDashboard as LayoutDashboardIcon,
  Link as LinkIcon,
  List as ListIcon,
  ListOrdered as ListOrderedIcon,
  Loader2 as LoaderIcon,
  Lock as LockIcon,
  LogOut as LogOutIcon,
  Mail as MailIcon,
  Medal as MedalIcon,
  Menu as MenuIcon,
  MessageCircle as MessageCircleIcon,
  Mic as MicIcon,
  Moon as MoonIcon,
  Package as PackageIcon,
  Pencil as PencilIcon,
  PenTool as PenToolIcon,
  Phone as PhoneIcon,
  Play as PlayIcon,
  Plus as PlusIcon,
  Printer as PrinterIcon,
  RefreshCw as RefreshCwIcon,
  Ruler as RulerIcon,
  ScanEye as ScanEyeIcon,
  Scissors as ScissorsIcon,
  Search as SearchIcon,
  Send as SendIcon,
  Settings as SettingsIcon,
  Shield as ShieldIcon,
  Smartphone as SmartphoneIcon,
  Smile as SmileIcon,
  Sparkles as SparklesIcon,
  Star as StarIcon,
  Stethoscope as StethoscopeIcon,
  Sun as SunIcon,
  Tags as TagsIcon,
  Target as TargetIcon,
  Trash as TrashIcon,
  TrendingDown as TrendingDownIcon,
  TrendingUp as TrendingUpIcon,
  Trophy as TrophyIcon,
  Truck as TruckIcon,
  Underline as UnderlineIcon,
  Undo as UndoIcon,
  UploadCloud as UploadCloudIcon,
  User as UserIcon,
  UserMinus as UserMinusIcon,
  UserPlus as UserPlusIcon,
  Users as UsersIcon,
  Video as VideoIcon,
  Wallet as WalletIcon,
  Wrench as WrenchIcon,
  X as XIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
};

// Branded icons (not in Lucide)
export const GoogleIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.84z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export const MicrosoftIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path
      d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zM24 11.4H12.6V0H24v11.4z"
      fill="#f35022"
    />
    <path d="M11.4 24H0V12.6h11.4V24z" fill="#00a1f1" />
    <path d="M24 24H12.6V12.6H24V24z" fill="#ffbb00" />
    <path d="M11.4 11.4H0V0h11.4v11.4z" fill="#f65314" />
    <path d="M24 11.4H12.6V0H24v11.4z" fill="#7cbb00" />
  </svg>
);

export const AngleIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m3 21 10-10" />
    <path d="m21 21-10-10" />
    <circle cx="13" cy="11" r="2" />
  </svg>
);

// Compatibility alias for the specific build error
export const WarningIcon = AlertTriangle;

export const ShieldCheckIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

export const MoreVerticalIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="19" r="1" />
  </svg>
);

export const ArrowUpRightIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
);

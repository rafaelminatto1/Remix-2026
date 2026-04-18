import { AlertCircleIcon, BellIcon, CalendarIcon, CheckCircleIcon, XIcon } from "./Icons";

interface PowerUpsModalProps {
  onClose: () => void;
}

export default function PowerUpsModal({ onClose }: PowerUpsModalProps) {
  const powerUps = [
    {
      id: "birthday",
      title: "Lembrete de Aniversário",
      description:
        'Cria automaticamente uma tarefa na coluna "A Fazer" no dia do aniversário de um paciente ativo.',
      icon: BellIcon,
      enabled: true,
      color: "text-purple-600 bg-purple-100",
    },
    {
      id: "followup",
      title: "Follow-up Pós-Alta",
      description: 'Cria uma tarefa "Ligar para [Paciente]" 30 dias após a sessão de alta.',
      icon: AlertCircleIcon,
      enabled: false,
      color: "text-blue-600 bg-blue-100",
    },
    {
      id: "agenda-sync",
      title: "Sincronização com Agenda",
      description:
        'Tarefas com data de entrega aparecem como "Lembretes" na Agenda do profissional responsável.',
      icon: CalendarIcon,
      enabled: true,
      color: "text-emerald-600 bg-emerald-100",
    },
    {
      id: "auto-archive",
      title: "Auto-Arquivamento",
      description: 'Tarefas na coluna "Concluído" são arquivadas automaticamente após 7 dias.',
      icon: CheckCircleIcon,
      enabled: false,
      color: "text-slate-600 bg-slate-100",
    },
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-black text-slate-900">Automações (Power-Ups)</h2>
            <p className="text-sm text-slate-500 mt-1">
              Habilite automações para otimizar a rotina da sua clínica.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {powerUps.map((powerUp) => (
            <div
              key={powerUp.id}
              className="flex items-start gap-4 p-4 rounded-xl border border-slate-200 hover:border-primary/30 transition-colors bg-white"
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${powerUp.color}`}
              >
                <powerUp.icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-800">{powerUp.title}</h3>
                <p className="text-sm text-slate-500 mt-1 leading-relaxed">{powerUp.description}</p>
              </div>
              <div className="shrink-0 pt-1">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    defaultChecked={powerUp.enabled}
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 text-sm font-bold text-white bg-primary hover:bg-primary/90 rounded-lg shadow-sm transition-colors"
          >
            Concluído
          </button>
        </div>
      </div>
    </div>
  );
}

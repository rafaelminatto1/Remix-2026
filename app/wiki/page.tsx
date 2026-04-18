"use client";

import {
  ArrowLeft,
  Edit,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  Video as VideoIcon,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  ActivityIcon,
  BookOpenIcon,
  FileTextIcon,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  SparklesIcon,
  TargetIcon,
  TrendingUpIcon,
} from "../../components/Icons";
import { generateJSON } from "../../services/aiService";

const MOCK_TRAILS = [
  {
    id: "1",
    title: "Trilha: LCA e Retorno ao Esporte",
    description:
      "Objetivo clínico: Padronizar prevenção, reabilitação e retorno ao esporte após lesão ou reconstrução de LCA com base em critérios e não apenas em tempo. Foco em simetria de força e testes funcionais.",
    icon: TargetIcon,
    protocolsCount: 12,
  },
  {
    id: "2",
    title: "Trilha: Artroplastia de Joelho e Quadril",
    description:
      "Objetivo clínico: Organizar condutas para pré-habilitação, mobilização precoce e progressão funcional após TKA, THA e fratura de quadril. Redução de tempo de internação e ganho de ADM.",
    icon: ActivityIcon,
    protocolsCount: 8,
  },
  {
    id: "3",
    title: "Trilha: Ombro Ortopédico e Pós-Operatório",
    description:
      "Objetivo clínico: Guiar conduta em manguito rotador, osteoartrose glenoumeral e instabilidade pós-cirúrgica com foco em função, dor e retorno às atividades de vida diária.",
    icon: ShieldIcon,
    protocolsCount: 15,
  },
  {
    id: "4",
    title: "Trilha: Tornozelo, Aquiles e Instabilidade",
    description:
      "Objetivo clínico: Concentrar evidência para entorse lateral, tendão de Aquiles, instabilidade crônica e retorno ao esporte após cirurgias no tornozelo.",
    icon: TrendingUpIcon,
    protocolsCount: 6,
  },
];

const INITIAL_ARTICLES = [
  {
    id: "1",
    title: "ACLR: Aspetar clinical practice guidelines",
    category: "PÓS-OPERATORIO",
    region: "Joelho",
    type: "Diretriz Clínica",
    year: "2023",
    keyFindings: [
      "Exercício é principal eixo da reabilitação",
      "Modalidades podem apoiar fase inicial",
    ],
    question: "Como padronizar critérios de alta?",
    content:
      "A reabilitação após reconstrução do ligamento cruzado anterior (LCA) deve ser baseada em critérios e não apenas no tempo. O retorno ao esporte exige força simétrica, estabilidade dinâmica e confiança psicológica. O protocolo Aspetar enfatiza a importância da avaliação isocinética e testes de salto (hop tests) antes da liberação médica.",
    imageUrl: "https://picsum.photos/seed/knee/800/400",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
  },
  {
    id: "2",
    title: "ACLR: practice guidelines baseadas em evidência",
    category: "PÓS-OPERATORIO",
    region: "Joelho",
    type: "Guia",
    year: "2016",
    keyFindings: [
      "Reabilitação em fases baseadas em critérios",
      "Bateria de testes para retorno seguro",
    ],
    question: "Quais testes são mínimos para retorno?",
    content:
      "Este guia estabelece que a progressão da reabilitação deve respeitar a cicatrização biológica do enxerto, mas avançar conforme o paciente atinge marcos funcionais. A fase final deve incluir perturbações inesperadas e treino de agilidade.",
    imageUrl: "",
    videoUrl: "",
  },
  {
    id: "3",
    title: "Achilles tendinopathy: revisão 2018",
    category: "ORTOPEDIA",
    region: "Tornozelo",
    type: "Diretriz Clínica",
    year: "2018",
    keyFindings: ["Baseia manejo em exercício estruturado", "Reforça progressão de carga segura"],
    question: "Qual janela ideal para carga excêntrica?",
    content:
      "A tendinopatia de Aquiles responde melhor a protocolos de carga progressiva. O protocolo de Alfredson (exercícios excêntricos) e os protocolos de carga pesada e lenta (HSR) mostram eficácia semelhante. O repouso absoluto é contraindicado.",
    imageUrl: "https://picsum.photos/seed/ankle/800/400",
    videoUrl: "",
  },
];

export default function WikiPage() {
  const [articles, setArticles] = useState(INITIAL_ARTICLES);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("Knowledge Hub");
  const [selectedLevel, setSelectedLevel] = useState("Todas as fontes");
  const [isSemanticSearch, setIsSemanticSearch] = useState(false);
  const [aiContent, setAiContent] = useState("");

  // View Management
  const [mainView, setMainView] = useState<
    "dashboard" | "hub" | "trail" | "article_detail" | "article_form"
  >("hub");
  const [selectedTrail, setSelectedTrail] = useState<any>(null);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);

  // Form State
  const [formData, setFormData] = useState({
    id: "",
    title: "",
    category: "",
    region: "",
    type: "Diretriz Clínica",
    year: new Date().getFullYear().toString(),
    question: "",
    content: "",
    imageUrl: "",
    videoUrl: "",
    keyFindings: [""],
  });

  const filteredArticles = articles.filter((article) => {
    const searchLower = searchTerm.toLowerCase();
    let matchesSearch =
      article.title.toLowerCase().includes(searchLower) ||
      article.category.toLowerCase().includes(searchLower);

    if (isSemanticSearch && !matchesSearch && searchTerm.length > 2) {
      matchesSearch =
        article.content?.toLowerCase().includes(searchLower) ||
        article.keyFindings?.some((f: string) => f.toLowerCase().includes(searchLower));
    }

    const matchesLevel = selectedLevel === "Todas as fontes" || article.type === selectedLevel;
    return matchesSearch && matchesLevel;
  });

  const handleAiImport = async () => {
    if (!aiContent.trim()) {
      toast.error("Por favor, insira algum conteúdo para a IA processar.");
      return;
    }
    toast.loading("Processando conteúdo com IA...", { id: "ai-import" });
    try {
      const response =
        await generateJSON(`Analise o seguinte conteúdo clínico e extraia as informações no formato JSON:
        {
          "title": "Título do Artigo/Diretriz",
          "category": "Categoria (ex: PÓS-OPERATORIO, AVALIAÇÃO)",
          "region": "Região do Corpo",
          "type": "Tipo de Documento (Diretriz Clínica, Consenso, Guia, Revisão Sistemática, Protocolo Interno)",
          "year": "Ano de publicação",
          "question": "Pergunta Clínica Central",
          "content": "Conteúdo Detalhado (resumo estruturado)",
          "keyFindings": ["Descoberta 1", "Descoberta 2"]
        }
        
        Conteúdo:
        ${aiContent}`);

      const parsed = response;
      const newArticle = {
        id: Math.random().toString(36).substr(2, 9),
        title: parsed.title || "Artigo Importado via IA",
        category: parsed.category || "GERAL",
        region: parsed.region || "Geral",
        type: parsed.type || "Artigo",
        year: parsed.year || new Date().getFullYear().toString(),
        question: parsed.question || "",
        content: parsed.content || aiContent,
        keyFindings: parsed.keyFindings || ["Conteúdo processado automaticamente"],
        imageUrl: "",
        videoUrl: "",
      };

      setArticles([newArticle, ...articles]);
      toast.success("Conteúdo importado com sucesso!", { id: "ai-import" });
      setAiContent("");
      setSelectedArticle(newArticle);
      setMainView("article_detail");
    } catch (_error) {
      toast.error("Erro ao processar conteúdo.", { id: "ai-import" });
    }
  };

  const handleOpenArticle = (article: any) => {
    setSelectedArticle(article);
    setMainView("article_detail");
  };

  const handleCreateNew = () => {
    setFormData({
      id: "",
      title: "",
      category: "",
      region: "",
      type: "Diretriz Clínica",
      year: new Date().getFullYear().toString(),
      question: "",
      content: "",
      imageUrl: "",
      videoUrl: "",
      keyFindings: [""],
    });
    setMainView("article_form");
  };

  const handleEditArticle = (article: any) => {
    setFormData({
      ...article,
      keyFindings: article.keyFindings.length ? article.keyFindings : [""],
    });
    setMainView("article_form");
  };

  const handleDeleteArticle = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este documento?")) {
      setArticles(articles.filter((a) => a.id !== id));
      toast.success("Documento excluído com sucesso!");
      setMainView("hub");
    }
  };

  const handleSaveArticle = () => {
    if (!formData.title) {
      toast.error("O título é obrigatório.");
      return;
    }

    const cleanFindings = formData.keyFindings.filter((f) => f.trim() !== "");

    if (formData.id) {
      // Update
      setArticles(
        articles.map((a) =>
          a.id === formData.id ? { ...formData, keyFindings: cleanFindings } : a
        )
      );
      toast.success("Documento atualizado!");
      setSelectedArticle({ ...formData, keyFindings: cleanFindings });
      setMainView("article_detail");
    } else {
      // Create
      const newArticle = { ...formData, id: Date.now().toString(), keyFindings: cleanFindings };
      setArticles([newArticle, ...articles]);
      toast.success("Novo documento criado!");
      setMainView("hub");
    }
  };

  const handleFindingChange = (index: number, value: string) => {
    const newFindings = [...formData.keyFindings];
    newFindings[index] = value;
    setFormData({ ...formData, keyFindings: newFindings });
  };

  const addFinding = () => {
    setFormData({ ...formData, keyFindings: [...formData.keyFindings, ""] });
  };

  const removeFinding = (index: number) => {
    const newFindings = formData.keyFindings.filter((_, i) => i !== index);
    setFormData({ ...formData, keyFindings: newFindings });
  };

  // --- RENDER FUNCTIONS ---

  const renderDashboard = () => (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      <h2 className="text-2xl font-bold text-gray-900">Dashboard da Wiki</h2>
      <p className="text-gray-600">
        Acompanhe o engajamento da equipe clínica e o crescimento da base de conhecimento.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <BookOpenIcon className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-700">Total de Artigos</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">{articles.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
              <ShieldIcon className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-700">Artigos Verificados</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">{Math.floor(articles.length * 0.8)}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
              <ActivityIcon className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-700">Acessos no Mês</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">1,248</p>
        </div>
      </div>
    </div>
  );

  const renderTrail = () => (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <button
        onClick={() => setMainView("hub")}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar para o Hub
      </button>

      <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-6">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl shrink-0">
            {selectedTrail?.icon && <selectedTrail.icon className="w-8 h-8" />}
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">{selectedTrail?.title}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {selectedTrail?.protocolsCount} protocolos associados
            </p>
          </div>
        </div>

        <div className="prose max-w-none">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Visão Geral</h3>
          <p className="text-gray-600 leading-relaxed text-sm md:text-base">
            {selectedTrail?.description}
          </p>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Artigos Recomendados nesta Trilha
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {articles.slice(0, 2).map((article) => (
              <div
                key={article.id}
                onClick={() => handleOpenArticle(article)}
                className="p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md cursor-pointer transition-all"
              >
                <h4 className="font-bold text-gray-900 mb-1 line-clamp-2">{article.title}</h4>
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                  {article.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderArticleDetail = () => (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4">
        <button
          onClick={() => setMainView("hub")}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => handleEditArticle(selectedArticle)}
            className="flex-1 sm:flex-none flex justify-center items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            <Edit className="w-4 h-4" /> Editar
          </button>
          <button
            onClick={() => handleDeleteArticle(selectedArticle.id)}
            className="flex-1 sm:flex-none flex justify-center items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
          >
            <Trash2 className="w-4 h-4" /> Excluir
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        {selectedArticle?.imageUrl && (
          <div className="w-full h-48 md:h-64 bg-gray-100 relative">
            <img
              src={selectedArticle.imageUrl}
              alt={selectedArticle.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-4 md:p-8">
          <div className="flex flex-wrap items-center gap-2 text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">
            <span className="bg-gray-100 px-2 py-1 rounded-md">{selectedArticle?.category}</span>
            <span className="hidden md:inline">•</span>
            <span>{selectedArticle?.region}</span>
            <span className="hidden md:inline">•</span>
            <span className="text-blue-600">{selectedArticle?.type}</span>
            <span className="hidden md:inline">•</span>
            <span>{selectedArticle?.year}</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
            {selectedArticle?.title}
          </h1>

          {selectedArticle?.question && (
            <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-8 rounded-r-lg">
              <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">
                Pergunta Clínica Central
              </h4>
              <p className="text-amber-900 italic">"{selectedArticle.question}"</p>
            </div>
          )}

          <div className="prose max-w-none text-gray-700 mb-8">
            {selectedArticle?.content ? (
              <p className="leading-relaxed whitespace-pre-wrap">{selectedArticle.content}</p>
            ) : (
              <p className="italic text-gray-400">
                Nenhum conteúdo detalhado disponível para este documento.
              </p>
            )}
          </div>

          {selectedArticle?.videoUrl && (
            <div className="mb-8">
              <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                <VideoIcon className="w-4 h-4 text-blue-500" /> Vídeo Demonstrativo
              </h4>
              <video controls className="w-full rounded-xl border border-gray-200 bg-black">
                <source src={selectedArticle.videoUrl} type="video/mp4" />
                Seu navegador não suporta o elemento de vídeo.
              </video>
            </div>
          )}

          {selectedArticle?.keyFindings && selectedArticle.keyFindings.length > 0 && (
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
              <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
                Key Findings (Principais Descobertas)
              </h4>
              <ul className="space-y-3">
                {selectedArticle.keyFindings.map((finding: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3 text-gray-700">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></div>
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderArticleForm = () => (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4">
        <button
          onClick={() => setMainView(formData.id ? "article_detail" : "hub")}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Cancelar
        </button>
        <button
          onClick={handleSaveArticle}
          className="w-full sm:w-auto flex justify-center items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm"
        >
          <Save className="w-4 h-4" /> Salvar Documento
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-8 shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          {formData.id ? "Editar Documento" : "Novo Documento Clínico"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título do Artigo/Diretriz *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Ex: Protocolo de Reabilitação LCA"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Ex: PÓS-OPERATORIO"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Região do Corpo</label>
            <input
              type="text"
              value={formData.region}
              onChange={(e) => setFormData({ ...formData, region: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Ex: Joelho"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Documento
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
            >
              <option>Diretriz Clínica</option>
              <option>Consenso</option>
              <option>Guia</option>
              <option>Revisão Sistemática</option>
              <option>Protocolo Interno</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ano</label>
            <input
              type="text"
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pergunta Clínica Central
            </label>
            <input
              type="text"
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Ex: Quais testes são mínimos para retorno?"
            />
          </div>

          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Conteúdo Detalhado
            </label>
            <textarea
              rows={6}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-y"
              placeholder="Escreva ou cole o conteúdo completo aqui..."
            ></textarea>
          </div>

          <div className="col-span-1 md:col-span-2 space-y-4">
            <label className="block text-sm font-medium text-gray-700">
              Key Findings (Principais Descobertas)
            </label>
            {formData.keyFindings.map((finding, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={finding}
                  onChange={(e) => handleFindingChange(idx, e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Descoberta chave..."
                />
                <button
                  onClick={() => removeFinding(idx)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ))}
            <button
              onClick={addFinding}
              className="text-sm text-blue-600 font-medium flex items-center gap-1 hover:text-blue-700"
            >
              <Plus className="w-4 h-4" /> Adicionar Descoberta
            </button>
          </div>

          <div className="col-span-1 md:col-span-2 pt-4 border-t border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Mídia (Opcional)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> URL da Imagem de Capa
                </label>
                <input
                  type="text"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                  <VideoIcon className="w-4 h-4" /> URL do Vídeo
                </label>
                <input
                  type="text"
                  value={formData.videoUrl}
                  onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderHub = () => (
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 animate-in fade-in duration-300">
      {/* Mobile Filters Toggle */}
      <div className="md:hidden flex justify-end mb-[-1rem]">
        <button
          onClick={() => {
            const filters = document.getElementById("wiki-filters");
            if (filters) {
              filters.classList.toggle("hidden");
            }
          }}
          className="flex items-center gap-2 text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Filtros
        </button>
      </div>

      {/* Left Column - Filters & AI Import */}
      <div id="wiki-filters" className="hidden md:block w-full md:w-80 shrink-0 space-y-6">
        {/* Advanced Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FileTextIcon className="w-4 h-4 text-blue-500" />
            Filtros Avançados
          </h3>

          <div className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Especialidade
              </label>
              <select className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Todas</option>
                <option>Ortopedia</option>
                <option>Esportiva</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Nível de Evidência
              </label>
              <div className="space-y-1">
                {["Todas as fontes", "Diretriz Clínica", "Consenso", "Guia", "Revisão Sistem."].map(
                  (level) => (
                    <button
                      key={level}
                      onClick={() => setSelectedLevel(level)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        selectedLevel === level
                          ? level === "Todas as fontes"
                            ? "bg-blue-600 text-white"
                            : "bg-emerald-500 text-white"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {level}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Status de Curadoria
              </label>
              <div className="space-y-1">
                {["Todos", "Verificados", "Pendentes"].map((status) => (
                  <button
                    key={status}
                    onClick={() => toast.info(`Filtro de status "${status}" selecionado`)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      status === "Todos"
                        ? "bg-emerald-400 text-white"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Base Certificada */}
        <div className="bg-slate-900 rounded-xl p-5 text-white">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-emerald-500/20 p-1.5 rounded-full">
              <ShieldIcon className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="text-sm font-bold">Base Certificada</h3>
          </div>
          <div className="flex justify-between items-end mb-4">
            <span className="text-sm text-slate-400">Total de itens</span>
            <span className="text-2xl font-bold">{articles.length}</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            A meta da clínica é manter 90% da base em status "Verificado".
          </p>
        </div>
      </div>

      {/* Right Column - AI Import & Articles */}
      <div className="flex-1 space-y-6">
        {/* AI Import Box */}
        <div className="bg-white rounded-xl border border-blue-100 p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl -mr-20 -mt-20 opacity-50 pointer-events-none"></div>

          <div className="flex items-start gap-4 mb-6 relative z-10">
            <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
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
              >
                <path d="M12 2v20" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Importação Clínica IA</h2>
              <p className="text-sm text-gray-500 mt-1">
                Alimente o "Cérebro" do sistema com artigos e protocolos internos.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 relative z-10">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Especialidade
              </label>
              <select className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Selecione...</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Parte do Corpo
              </label>
              <select className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Selecione...</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Tipo de Conteúdo
              </label>
              <select className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Selecione...</option>
              </select>
            </div>
          </div>

          <div className="relative z-10">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
              Conteúdo Clínico (Texto ou Resumo)
            </label>
            <textarea
              rows={4}
              value={aiContent}
              onChange={(e) => setAiContent(e.target.value)}
              placeholder="Cole aqui o texto do artigo, protocolo ou diretriz clínica..."
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            ></textarea>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-4 relative z-10 gap-4">
            <p className="text-xs text-amber-600 flex items-center gap-1">
              <SparklesIcon className="w-3 h-3 shrink-0" />
              Este conteúdo será processado via Cloudflare AI Gateway e salvo no banco vetorial.
            </p>
            <button
              onClick={handleAiImport}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" x2="12" y1="3" y2="15" />
              </svg>
              Alimentar IA
            </button>
          </div>
        </div>

        {/* Search and Action Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          <div className="relative flex-1 w-full">
            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pesquisar diretrizes clínica"
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto hide-scrollbar pb-2 md:pb-0">
            <div
              onClick={() => {
                setIsSemanticSearch(!isSemanticSearch);
                toast.success(
                  isSemanticSearch ? "Busca semântica desativada" : "Busca semântica ativada!"
                );
              }}
              className={`flex items-center gap-2 border rounded-xl px-3 py-2 cursor-pointer transition-colors shrink-0 ${isSemanticSearch ? "bg-blue-50 border-blue-200" : "bg-white border-gray-200"}`}
            >
              <span
                className={`text-sm font-medium ${isSemanticSearch ? "text-blue-700" : "text-gray-700"}`}
              >
                IA SEMANTIC
              </span>
              <div
                className={`w-10 h-5 rounded-full relative transition-colors ${isSemanticSearch ? "bg-blue-500" : "bg-gray-200"}`}
              >
                <div
                  className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isSemanticSearch ? "left-6" : "left-1"}`}
                ></div>
              </div>
            </div>
            <button
              onClick={() => toast.info("Visualização em grade")}
              className="bg-emerald-500 hover:bg-emerald-600 text-white p-2.5 rounded-xl transition-colors shrink-0"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="7" height="7" x="3" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="14" rx="1" />
                <rect width="7" height="7" x="3" y="14" rx="1" />
              </svg>
            </button>
            <button
              onClick={() => toast.info("Compartilhar base de conhecimento")}
              className="bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 p-2.5 rounded-xl transition-colors shrink-0"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
                <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
              </svg>
            </button>
            <button
              onClick={handleCreateNew}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2 shrink-0 flex-1 md:flex-none"
            >
              <PlusIcon className="w-4 h-4" />
              Novo
            </button>
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {filteredArticles.length === 0 ? (
            <div className="col-span-full py-12 text-center text-gray-500">
              Nenhum artigo encontrado para os filtros selecionados.
            </div>
          ) : (
            filteredArticles.map((article) => (
              <div
                key={article.id}
                onClick={() => handleOpenArticle(article)}
                className="bg-white rounded-xl border border-gray-200 p-4 md:p-5 flex flex-col hover:shadow-md transition-shadow cursor-pointer"
              >
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                  {article.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-4 uppercase tracking-wider font-semibold">
                  <span>{article.category}</span>
                  <span>•</span>
                  <span>{article.region}</span>
                </div>

                <div className="flex items-center gap-2 mb-6">
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-bold px-2 py-1 rounded-md">
                    {article.type}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">{article.year}</span>
                </div>

                {article.question && (
                  <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase tracking-wider mb-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4" />
                        <path d="M12 8h.01" />
                      </svg>
                      Clinician Q&A:
                    </div>
                    <p className="text-sm text-amber-900 italic line-clamp-2">
                      "{article.question}"
                    </p>
                  </div>
                )}

                <div className="flex-1">
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2">
                    Key Findings
                  </h4>
                  <ul className="space-y-2">
                    {article.keyFindings.slice(0, 2).map((finding, idx) => (
                      <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-gray-400 mt-1">•</span>
                        <span className="line-clamp-2">{finding}</span>
                      </li>
                    ))}
                    {article.keyFindings.length > 2 && (
                      <li className="text-xs text-blue-600 font-medium mt-1">
                        +{article.keyFindings.length - 2} descobertas...
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-4rem)]">
      {/* Mobile Sidebar Toggle */}
      <div className="md:hidden bg-white border-b border-gray-200 p-4 flex items-center justify-between">
        <h2 className="font-bold text-gray-800">Menu da Wiki</h2>
        <button
          onClick={() => {
            const sidebar = document.getElementById("wiki-sidebar");
            if (sidebar) {
              sidebar.classList.toggle("hidden");
            }
          }}
          className="p-2 bg-gray-100 rounded-lg text-gray-600"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>

      {/* Sidebar / Filters */}
      <div
        id="wiki-sidebar"
        className="hidden md:flex w-full md:w-64 border-b md:border-b-0 md:border-r border-gray-200 bg-white flex-col shrink-0 overflow-y-auto"
      >
        <div className="p-4">
          <div className="relative mb-6">
            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (mainView !== "hub") {
                  setMainView("hub");
                  setActiveTab("Knowledge Hub");
                }
              }}
              placeholder="Buscar na Wiki..."
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1 mb-8">
            <button
              onClick={() => {
                setActiveTab("Dashboard");
                setMainView("dashboard");
                if (window.innerWidth < 768)
                  document.getElementById("wiki-sidebar")?.classList.add("hidden");
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === "Dashboard" ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-50"}`}
            >
              <FileTextIcon className="w-4 h-4" />
              Dashboard
            </button>
            <button
              onClick={() => {
                setActiveTab("Knowledge Hub");
                setMainView("hub");
                if (window.innerWidth < 768)
                  document.getElementById("wiki-sidebar")?.classList.add("hidden");
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === "Knowledge Hub" ? "bg-amber-50 text-amber-700" : "text-gray-600 hover:bg-gray-50"}`}
            >
              <BookOpenIcon className="w-4 h-4" />
              Knowledge Hub
            </button>
          </div>

          <div className="mb-6">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-3">
              Trilhas de Evidência
            </h3>
            <div className="space-y-1">
              {MOCK_TRAILS.map((trilha) => (
                <button
                  key={trilha.id}
                  onClick={() => {
                    setSelectedTrail(trilha);
                    setMainView("trail");
                    setActiveTab("");
                    if (window.innerWidth < 768)
                      document.getElementById("wiki-sidebar")?.classList.add("hidden");
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors text-left truncate ${mainView === "trail" && selectedTrail?.id === trilha.id ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-50"}`}
                >
                  <trilha.icon
                    className={`w-4 h-4 shrink-0 ${mainView === "trail" && selectedTrail?.id === trilha.id ? "text-blue-500" : "text-gray-400"}`}
                  />
                  <span className="truncate">{trilha.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-3">
              Explorar
            </h3>
            <button
              onClick={() => {
                handleCreateNew();
                if (window.innerWidth < 768)
                  document.getElementById("wiki-sidebar")?.classList.add("hidden");
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              + Nova Página
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-gray-50/50 p-4 md:p-8">
        {mainView === "dashboard" && renderDashboard()}
        {mainView === "hub" && renderHub()}
        {mainView === "trail" && renderTrail()}
        {mainView === "article_detail" && renderArticleDetail()}
        {mainView === "article_form" && renderArticleForm()}
      </div>
    </div>
  );
}

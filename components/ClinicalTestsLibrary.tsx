import { useState, useMemo } from "react";
import { CheckCircleIcon, FileTextIcon, PenToolIcon, SearchIcon, TrashIcon } from "./Icons";

export const MOCK_TESTS = [
  {
    id: "1",
    name: "Teste de Lachman",
    nameEn: "Lachman Test",
    category: "Ortopedia",
    region: "Joelho",
    purpose: "Confirmar instabilidade anterior do joelho em suspeita de lesão do LCA.",
    execution:
      "Paciente em supino, joelho flexionado a 20-30 graus. O examinador estabiliza o fêmur com uma mão e traciona a tíbia anteriormente com a outra.",
    interpretation:
      'Translação anterior excessiva da tíbia em relação ao fêmur com "end-point" macio.',
    reference: "Lachman et al. 1976",
    tags: ["lca", "joelho", "lachman"],
    isCustom: true,
    materialsCount: 2,
  },
  {
    id: "2",
    name: "Pivot Shift",
    nameEn: "Pivot Shift Test",
    category: "Ortopedia",
    region: "Joelho",
    purpose: "Confirmar instabilidade rotacional do joelho em suspeita de lesão do LCA.",
    execution:
      "Paciente em supino. O examinador levanta a perna, aplica uma força em valgo e rotação interna na tíbia, enquanto flexiona o joelho.",
    interpretation:
      'Subluxação anterior da tíbia em extensão que se reduz com um "clique" ou "ressalto" ao redor de 30-40 graus de flexão.',
    reference: "Galway et al. 1972",
    tags: ["lca", "joelho", "pivot-shift"],
    isCustom: false,
    materialsCount: 2,
  },
  {
    id: "3",
    name: "Teste de Gaveta Anterior",
    nameEn: "Anterior Drawer Test",
    category: "Ortopedia",
    region: "Joelho",
    purpose: "Avaliar a integridade do ligamento cruzado anterior (LCA).",
    execution:
      "Paciente em supino, quadril flexionado a 45 graus e joelho flexionado a 90 graus. O examinador senta no pé do paciente e traciona a tíbia anteriormente.",
    interpretation:
      "Translação anterior excessiva da tíbia em relação ao fêmur (> 5mm comparado ao lado contralateral).",
    reference: "Huang et al. 2022",
    tags: ["lca", "joelho", "gaveta"],
    isCustom: true,
    materialsCount: 0,
  },
  {
    id: "4",
    name: "Teste de Neer",
    nameEn: "Neer Impingement Test",
    category: "Ortopedia",
    region: "Ombro",
    purpose: "Avaliar a presença de síndrome do impacto subacromial.",
    execution:
      "O examinador estabiliza a escápula do paciente e eleva passivamente o braço do paciente em flexão anterior máxima com rotação interna.",
    interpretation:
      "A dor na região anterior ou lateral do ombro indica um teste positivo para impacto.",
    reference: "Neer 1983",
    tags: ["ombro", "impacto", "neer"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "5",
    name: "Teste de Hawkins-Kennedy",
    nameEn: "Hawkins-Kennedy Test",
    category: "Ortopedia",
    region: "Ombro",
    purpose: "Avaliar a presença de síndrome do impacto subacromial.",
    execution:
      "Paciente com o ombro e cotovelo flexionados a 90 graus. O examinador aplica uma rotação interna forçada no ombro.",
    interpretation: "A reprodução da dor no ombro indica um teste positivo.",
    reference: "Hawkins & Kennedy 1980",
    tags: ["ombro", "impacto", "hawkins"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "6",
    name: "Teste de Jobe (Empty Can)",
    nameEn: "Empty Can Test",
    category: "Ortopedia",
    region: "Ombro",
    purpose: "Avaliar a integridade do tendão do músculo supraespinhal.",
    execution:
      "Braços abduzidos a 90 graus no plano escapular (30 graus anterior à linha coronal) com rotação interna completa (polegares apontando para baixo). O examinador aplica resistência para baixo.",
    interpretation: "Fraqueza ou dor indicam possível tendinopatia ou ruptura do supraespinhal.",
    reference: "Jobe & Moynes 1982",
    tags: ["ombro", "manguito", "supraespinhal", "jobe"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "7",
    name: "Teste de Thomas",
    nameEn: "Thomas Test",
    category: "Ortopedia",
    region: "Quadril",
    purpose: "Avaliar a presença de contratura em flexão do quadril (músculo iliopsoas).",
    execution:
      "Paciente em supino. O paciente flexiona um joelho em direção ao peito, mantendo a outra perna estendida na maca.",
    interpretation:
      "Se a perna estendida se elevar da maca, o teste é positivo para contratura dos flexores do quadril.",
    reference: "Thomas 1876",
    tags: ["quadril", "iliopsoas", "contratura"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "8",
    name: "Teste de Phalen",
    nameEn: "Phalen Test",
    category: "Ortopedia",
    region: "Punho/Mão",
    purpose: "Avaliar a presença de Síndrome do Túnel do Carpo.",
    execution:
      "O paciente flexiona os punhos ao máximo, pressionando o dorso das mãos um contra o outro por 60 segundos.",
    interpretation:
      "Reprodução de formigamento ou dormência no território do nervo mediano (polegar, indicador, médio e metade radial do anelar).",
    reference: "Phalen 1966",
    tags: ["punho", "tunel-do-carpo", "nervo-mediano"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "9",
    name: "Teste de Tinel (Punho)",
    nameEn: "Tinel Sign (Wrist)",
    category: "Neurologia",
    region: "Punho/Mão",
    purpose: "Avaliar irritação do nervo mediano no túnel do carpo.",
    execution:
      "O examinador percute levemente sobre o trajeto do nervo mediano no aspecto volar do punho.",
    interpretation:
      "Sensação de choque ou formigamento irradiando para os dedos inervados pelo nervo mediano.",
    reference: "Tinel 1915",
    tags: ["punho", "nervo", "tinel"],
    isCustom: false,
    materialsCount: 1,
  },
  {
    id: "10",
    name: "Teste de Spurling",
    nameEn: "Spurling Test",
    category: "Ortopedia",
    region: "Coluna Cervical",
    purpose: "Avaliar radiculopatia cervical.",
    execution:
      "O paciente estende e inclina a cabeça para o lado afetado. O examinador aplica compressão axial no topo da cabeça.",
    interpretation:
      "Reprodução da dor ou parestesia irradiando para o braço no território da raiz nervosa afetada.",
    reference: "Spurling & Scoville 1944",
    tags: ["cervical", "radiculopatia", "spurling"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "11",
    name: "Teste de Lasegue (Elevação da Perna Reta)",
    nameEn: "Straight Leg Raise Test",
    category: "Ortopedia",
    region: "Coluna Lombar",
    purpose: "Avaliar irritação radicular lombar ou ciatalgia.",
    execution:
      "Paciente em supino. O examinador eleva passivamente a perna do paciente com o joelho estendido.",
    interpretation:
      "Dor irradiada para a perna (abaixo do joelho) entre 30 e 70 graus de elevação indica compressão radicular (L4, L5 ou S1).",
    reference: "Lasegue 1864",
    tags: ["lombar", "ciatico", "lasegue"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "12",
    name: "Teste de Apley (Compressão e Tração)",
    nameEn: "Apley Grind Test",
    category: "Ortopedia",
    region: "Joelho",
    purpose: "Diferenciar lesão meniscal de lesão ligamentar no joelho.",
    execution:
      "Paciente em prono com joelho flexionado a 90 graus. O examinador aplica compressão axial e rotação (para menisco) e depois tração e rotação (para ligamentos).",
    interpretation:
      "Dor com compressão indica lesão meniscal. Dor com tração indica lesão ligamentar.",
    reference: "Apley 1947",
    tags: ["joelho", "menisco", "apley"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "13",
    name: "Teste de Yergason",
    nameEn: "Yergason Test",
    category: "Ortopedia",
    region: "Ombro",
    purpose: "Avaliar instabilidade do tendão da cabeça longa do bíceps ou tendinopatia bicipital.",
    execution:
      "Paciente com cotovelo flexionado a 90 graus e antebraço pronado. O examinador resiste à supinação e rotação externa ativas do paciente.",
    interpretation: "Dor no sulco bicipital ou ressalto do tendão do bíceps.",
    reference: "Yergason 1931",
    tags: ["ombro", "biceps", "yergason"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "14",
    name: "Teste de Trendelenburg",
    nameEn: "Trendelenburg Test",
    category: "Ortopedia",
    region: "Quadril",
    purpose: "Avaliar a força dos músculos abdutores do quadril (glúteo médio e mínimo).",
    execution:
      "O paciente fica em pé sobre uma perna só. O examinador observa o alinhamento da pelve.",
    interpretation:
      "Queda da pelve para o lado oposto ao membro de apoio indica fraqueza dos abdutores do lado de apoio.",
    reference: "Trendelenburg 1895",
    tags: ["quadril", "gluteo", "trendelenburg"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "15",
    name: "Teste de Finkelstein",
    nameEn: "Finkelstein Test",
    category: "Ortopedia",
    region: "Punho/Mão",
    purpose: "Avaliar a presença de Tenossinovite de De Quervain.",
    execution:
      "O paciente fecha a mão com o polegar dentro dos dedos. O examinador realiza um desvio ulnar passivo do punho.",
    interpretation:
      "Dor aguda no primeiro compartimento extensor do punho (processo estiloide do rádio).",
    reference: "Finkelstein 1930",
    tags: ["punho", "de-quervain", "finkelstein"],
    isCustom: false,
    materialsCount: 0,
  },
  {
    id: "16",
    name: "Teste de FABER (Patrick)",
    nameEn: "FABER Test",
    category: "Ortopedia",
    region: "Quadril",
    purpose: "Avaliar patologias na articulação do quadril ou na articulação sacroilíaca.",
    execution:
      "Paciente em supino. A perna testada é colocada em Flexão, ABdução e Rotação Externa (tornozelo sobre o joelho oposto). O examinador aplica pressão para baixo no joelho testado.",
    interpretation:
      "Dor na região anterior do quadril indica patologia articular; dor na região posterior indica patologia sacroilíaca.",
    reference: "Patrick 1917",
    tags: ["quadril", "sacroiliaca", "faber", "patrick"],
    isCustom: false,
    materialsCount: 0,
  },
];

const CATEGORIES = ["Todos", "Ortopedia", "Esportiva", "Pós-Operatório"];
const REGIONS = ["Joelho", "Ombro", "Quadril", "Tornozelo", "Cervical", "Membro Inferior"];

interface ClinicalTestsLibraryProps {
  tests: any[];
  selectionMode?: boolean;
  onSelectionChange?: (selectedIds: string[]) => void;
  onTestSelect?: (test: any) => void;
  onEditTest?: (test: any) => void;
  onDeleteTest?: (testId: string) => void;
}

export default function ClinicalTestsLibrary({
  tests,
  selectionMode = false,
  onSelectionChange,
  onTestSelect,
  onEditTest,
  onDeleteTest,
}: ClinicalTestsLibraryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filteredTests = useMemo(() => {
    const searchLower = searchTerm.toLowerCase();
    return tests.filter((test) => {
      const matchesSearch =
        test.name.toLowerCase().includes(searchLower) ||
        test.tags.some((tag) => tag.toLowerCase().includes(searchLower));
      const matchesCategory = selectedCategory === "Todos" || test.category === selectedCategory;
      const matchesRegion = !selectedRegion || test.region === selectedRegion;
      return matchesSearch && matchesCategory && matchesRegion;
    });
  }, [tests, searchTerm, selectedCategory, selectedRegion]);

  const toggleSelection = (id: string) => {
    if (!selectionMode) return;
    const newSelection = selectedIds.includes(id)
      ? selectedIds.filter((i) => i !== id)
      : [...selectedIds, id];
    setSelectedIds(newSelection);
    if (onSelectionChange) onSelectionChange(newSelection);
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider">
            Busca Clínica
          </h2>
          <div className="relative">
            <SearchIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar teste, tag ou articulação"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">
              Categorias
            </h3>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === cat
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">
              Regiões e Foco
            </h3>
            <div className="flex flex-wrap gap-2">
              {REGIONS.map((region) => (
                <button
                  key={region}
                  onClick={() => setSelectedRegion(selectedRegion === region ? null : region)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    selectedRegion === region
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Test Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTests.map((test) => {
          const isSelected = selectedIds.includes(test.id);
          return (
            <div
              key={test.id}
              className={`bg-white rounded-xl border overflow-hidden hover:shadow-md transition-all flex flex-col cursor-pointer ${isSelected ? "border-primary ring-2 ring-primary/20" : "border-slate-200"}`}
              onClick={() => (selectionMode ? toggleSelection(test.id) : onTestSelect?.(test))}
            >
              <div className="h-32 bg-slate-100 relative">
                {selectionMode && (
                  <div
                    className={`absolute top-3 left-3 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors z-10 ${isSelected ? "bg-primary border-primary" : "bg-white/80 border-slate-300 backdrop-blur-sm"}`}
                  >
                    {isSelected && <CheckCircleIcon className="w-4 h-4 text-white" />}
                  </div>
                )}
                {test.isCustom ? (
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-slate-700 text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
                    Customizado
                  </div>
                ) : (
                  <div className="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center gap-1.5">
                    <FileTextIcon className="w-3 h-3" />
                    Biblioteca
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {test.region}
                  </span>
                  {!selectionMode && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onTestSelect?.(test);
                      }}
                      className="text-primary text-xs font-semibold hover:text-primary/80 flex items-center gap-1"
                    >
                      VER DETALHES
                      <span className="text-lg leading-none">&rarr;</span>
                    </button>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">{test.name}</h3>
                <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">{test.purpose}</p>

                {test.tags && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {test.tags.map((tag) => (
                      <span
                        key={tag}
                        className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-md"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {!selectionMode && test.isCustom && (
                  <div className="flex justify-end gap-2 mt-2 pt-4 border-t border-slate-100">
                    {onEditTest && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditTest(test);
                        }}
                        className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-md transition-colors"
                        title="Editar teste"
                      >
                        <PenToolIcon className="w-4 h-4" />
                      </button>
                    )}
                    {onDeleteTest && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteTest(test.id);
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Excluir teste"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

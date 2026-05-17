import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Heart, Play, RotateCcw, Sparkles, Edit2, Check, RefreshCw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { categoryQuestions } from "@/data/questions";
import confetti from "canvas-confetti";

const initialDates = [
  {
    id: 1,
    title: "Sobre você e sobre mim",
    subtitle: "Conhecer histórias, gostos e detalhes que aproximam.",
    gradient: "from-blue-500 via-sky-400 to-cyan-300",
    total: 10,
    completed: 0,
  },
  {
    id: 2,
    title: "Metas, sonhos e futuro",
    subtitle: "Planos, desejos e caminhos que vocês querem construir.",
    gradient: "from-emerald-600 via-teal-500 to-cyan-400",
    total: 10,
    completed: 0,
  },
  {
    id: 3,
    title: "Sexo e intimidade",
    subtitle: "Desejo, vulnerabilidade, prazer e conexão física.",
    gradient: "from-rose-600 via-pink-500 to-orange-300",
    total: 10,
    completed: 0,
  },
  {
    id: 4,
    title: "Trabalho e dinheiro",
    subtitle: "Rotina, prioridades, finanças e responsabilidade.",
    gradient: "from-green-700 via-emerald-500 to-lime-300",
    total: 10,
    completed: 0,
  },
  {
    id: 5,
    title: "Comunicação e conflitos",
    subtitle: "Conversas difíceis, escuta e formas de resolver tensões.",
    gradient: "from-orange-600 via-amber-400 to-yellow-300",
    total: 10,
    completed: 0,
  },
  {
    id: 6,
    title: "Tempo de qualidade",
    subtitle: "Presença, cuidado e momentos realmente vividos juntos.",
    gradient: "from-sky-500 via-blue-400 to-indigo-300",
    total: 10,
    completed: 0,
  },
  {
    id: 7,
    title: "Saúde e estilo de vida",
    subtitle: "Hábitos, bem-estar, corpo, mente e rotina do casal.",
    gradient: "from-lime-600 via-green-500 to-emerald-300",
    total: 10,
    completed: 0,
  },
  {
    id: 8,
    title: "Respeito e compromisso",
    subtitle: "Acordos, limites, confiança e segurança emocional.",
    gradient: "from-violet-700 via-purple-500 to-fuchsia-300",
    total: 10,
    completed: 0,
  },
  {
    id: 9,
    title: "Date surpresa",
    subtitle: "Leveza, espontaneidade e pequenas aventuras a dois.",
    gradient: "from-yellow-500 via-amber-400 to-orange-300",
    total: 10,
    completed: 0,
  },
  {
    id: 10,
    title: "Nossa história",
    subtitle: "Memórias, aprendizados e celebração da jornada.",
    gradient: "from-blue-900 via-indigo-700 to-violet-500",
    total: 10,
    completed: 0,
  },
];

function percent(date) {
  if (!date) return 0;
  return Math.round((date.completed / date.total) * 100);
}

function statusLabel(date) {
  if (!date) return "Não iniciado";
  if (date.completed >= date.total) return "Realizado";
  if (date.completed > 0) return "Em andamento";
  return "Não iniciado";
}

export default function App() {
  const [dates, setDates] = useState(() => {
    const saved = localStorage.getItem("10dates_data");
    return saved ? JSON.parse(saved) : initialDates;
  });

  const [selectedId, setSelectedId] = useState(1);
  
  const [coupleName, setCoupleName] = useState(() => {
    return localStorage.getItem("10dates_couple_name") || "Nossa Jornada";
  });
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(coupleName);

  const selected = useMemo(() => dates.find((item) => item.id === selectedId) || dates[0], [dates, selectedId]);

  // Persistir dados
  useEffect(() => {
    localStorage.setItem("10dates_data", JSON.stringify(dates));
  }, [dates]);

  useEffect(() => {
    localStorage.setItem("10dates_couple_name", coupleName);
  }, [coupleName]);

  const totalProgress = useMemo(() => {
    const totalCards = dates.reduce((sum, item) => sum + item.total, 0);
    const doneCards = dates.reduce((sum, item) => sum + item.completed, 0);
    return totalCards > 0 ? Math.round((doneCards / totalCards) * 100) : 0;
  }, [dates]);

  const completedDates = useMemo(() => {
    return dates.filter((item) => item.completed >= item.total).length;
  }, [dates]);

  // Trigger confete ao atingir 100% de progresso geral ou ao concluir um date
  const triggerConfetti = (isFullCompletion = false) => {
    if (isFullCompletion) {
      // Chuva contínua de confete para celebração máxima
      const duration = 4 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

      const randomInRange = (min, max) => Math.random() * (max - min) + min;

      const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);
    } else {
      // Confete normal para conclusão de um date individual
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.7 },
        colors: ["#EC4899", "#8B5CF6", "#3B82F6", "#10B981", "#F59E0B"],
      });
    }
  };

  function completeOneCard() {
    let wasCompletedJustNow = false;
    let willAllBeCompleted = false;

    setDates((current) => {
      const updated = current.map((item) => {
        if (item.id === selectedId) {
          const nextCompleted = Math.min(item.completed + 1, item.total);
          if (nextCompleted === item.total && item.completed < item.total) {
            wasCompletedJustNow = true;
          }
          return { ...item, completed: nextCompleted };
        }
        return item;
      });

      // Checa se todas as categorias estarão 100% realizadas
      const allCompleted = updated.every(item => item.completed >= item.total);
      if (allCompleted) {
        willAllBeCompleted = true;
      }

      return updated;
    });

    // Timeout para dar tempo do estado atualizar e animar
    setTimeout(() => {
      if (willAllBeCompleted) {
        triggerConfetti(true);
      } else if (wasCompletedJustNow) {
        triggerConfetti(false);
      }
    }, 150);
  }

  function markAsDone() {
    let wasCompletedJustNow = false;
    let willAllBeCompleted = false;

    setDates((current) => {
      const updated = current.map((item) => {
        if (item.id === selectedId) {
          if (item.completed < item.total) {
            wasCompletedJustNow = true;
          }
          return { ...item, completed: item.total };
        }
        return item;
      });

      const allCompleted = updated.every(item => item.completed >= item.total);
      if (allCompleted) {
        willAllBeCompleted = true;
      }

      return updated;
    });

    setTimeout(() => {
      if (willAllBeCompleted) {
        triggerConfetti(true);
      } else if (wasCompletedJustNow) {
        triggerConfetti(false);
      }
    }, 150);
  }

  function resetDate() {
    setDates((current) =>
      current.map((item) =>
        item.id === selectedId ? { ...item, completed: 0 } : item
      )
    );
  }

  function resetAllProgress() {
    if (window.confirm("Você tem certeza que quer reiniciar o progresso de TODOS os 10 dates? Esta ação não pode ser desfeita.")) {
      setDates(initialDates);
      setSelectedId(1);
      triggerConfetti(false);
    }
  }

  function handleSaveName() {
    if (tempName.trim()) {
      setCoupleName(tempName.trim());
      setIsEditingName(false);
    }
  }

  // Pegar a lista de perguntas corretas baseada na categoria do date selecionado
  const currentQuestionsList = useMemo(() => {
    return categoryQuestions[selected.id] || [];
  }, [selected.id]);

  const currentQuestion = useMemo(() => {
    if (selected.completed >= selected.total) {
      return "Este date foi finalizado com sucesso! Vocês podem revisar as respostas, conversar livremente ou repetir quando quiserem.";
    }
    return currentQuestionsList[selected.completed] || "Nenhuma pergunta disponível.";
  }, [selected.completed, selected.total, currentQuestionsList]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white overflow-x-hidden font-sans relative pb-20">
      {/* Background elegante e atmosférico */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_15%,rgba(236,72,153,0.14),transparent_40%),radial-gradient(circle_at_70%_80%,rgba(59,130,246,0.12),transparent_45%)] pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />

      <main className="relative mx-auto max-w-7xl px-4 sm:px-6 py-8 md:py-16">
        
        {/* Cabeçalho */}
        <header className="mb-10 grid gap-6 md:grid-cols-[1.3fr_0.7fr] md:items-end">
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-rose-500/20 bg-rose-500/10 px-4 py-1.5 text-sm font-medium text-rose-300 backdrop-blur"
            >
              <Heart className="h-4 w-4 fill-rose-300/20 text-rose-400" />
              Jogo de Conexão Emocional e Íntima
            </motion.div>
            
            {/* Customização de Nome de Casal */}
            <div className="flex flex-wrap items-center gap-3">
              {isEditingName ? (
                <div className="flex items-center gap-2 bg-white/5 p-1 rounded-2xl border border-white/10 w-full max-w-md">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    maxLength={35}
                    className="flex-1 bg-transparent px-3 py-1 text-lg font-bold text-white focus:outline-none placeholder:text-zinc-500"
                    placeholder="Nossos nomes..."
                    onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                    autoFocus
                  />
                  <Button onClick={handleSaveName} size="sm" className="rounded-xl bg-rose-500 text-white hover:bg-rose-600 px-3 cursor-pointer">
                    <Check className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="group flex items-center gap-3">
                  <h2 className="text-xl md:text-2xl font-semibold text-rose-300/90 tracking-wide font-sans">
                    {coupleName}
                  </h2>
                  <button
                    onClick={() => {
                      setTempName(coupleName);
                      setIsEditingName(true);
                    }}
                    className="p-1.5 rounded-lg bg-white/5 text-white/50 hover:bg-white/10 hover:text-white transition duration-200 cursor-pointer"
                    title="Editar nomes"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="text-4xl font-extrabold tracking-tight sm:text-6xl font-sans bg-clip-text text-transparent bg-gradient-to-r from-white via-zinc-100 to-zinc-400"
            >
              10 Dates para se Conectar
            </motion.h1>
            <p className="max-w-2xl text-base leading-relaxed text-zinc-400 md:text-lg">
              Cultivem a cumplicidade e fortaleçam a intimidade do casal. Escolham uma categoria, respondam às cartas sem pressa, e celebrem cada etapa até completarem os 10 encontros.
            </p>
          </div>

          {/* Card de Progresso Geral */}
          <Card className="border-white/10 bg-white/5 text-white backdrop-blur-xl shadow-xl hover:border-white/20 transition-all duration-300 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-rose-500/10 via-transparent to-blue-500/5 pointer-events-none" />
            <CardContent className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-400">Progresso da jornada</span>
                <span className="font-extrabold text-rose-400 flex items-center gap-1.5 bg-rose-500/10 px-3 py-1 rounded-full text-xs">
                  <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                  {completedDates}/10 dates concluídos
                </span>
              </div>
              
              <div className="h-3.5 overflow-hidden rounded-full bg-white/10 p-0.5">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-400 to-indigo-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${totalProgress}%` }}
                  transition={{ type: "spring", stiffness: 60 }}
                />
              </div>

              <div className="mt-4 flex items-center justify-between text-sm text-zinc-400">
                <span>{totalProgress}% concluído</span>
                <span>{dates.reduce((sum, item) => sum + item.completed, 0)} de 100 cartas</span>
              </div>
            </CardContent>
          </Card>
        </header>

        {/* Layout de duas colunas */}
        <section className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          
          {/* Lado Esquerdo: Lista de 10 Dates */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-lg font-bold text-zinc-300 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-rose-400" />
                Selecione um Date
              </h3>
              <button
                onClick={resetAllProgress}
                className="text-xs font-semibold text-zinc-500 hover:text-rose-400 flex items-center gap-1.5 transition duration-200 cursor-pointer"
                title="Reiniciar todos os dates"
              >
                <RefreshCw className="h-3 w-3" />
                Reiniciar Jornada
              </button>
            </div>
            
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 max-h-[850px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
              {dates.map((date) => {
                const isSelected = selectedId === date.id;
                const done = date.completed >= date.total;
                const prog = percent(date);

                return (
                  <motion.button
                    key={date.id}
                    type="button"
                    onClick={() => setSelectedId(date.id)}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className={`group relative overflow-hidden rounded-3xl border p-5 text-left transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? "border-rose-500/80 bg-rose-500/10 shadow-[0_0_20px_rgba(236,72,153,0.15)]"
                        : "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20"
                    }`}
                  >
                    {/* Efeito luminoso de fundo */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${date.gradient} opacity-[0.06] group-hover:opacity-[0.15] transition duration-300`} />
                    
                    <div className="relative">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl font-black text-sm ${
                          isSelected ? "bg-rose-500 text-white" : "bg-white/10 text-zinc-300"
                        }`}>
                          {String(date.id).padStart(2, "0")}
                        </div>
                        <div className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          done 
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/10" 
                            : prog > 0 
                              ? "bg-blue-500/20 text-blue-300 border border-blue-500/10"
                              : "bg-white/5 text-zinc-400"
                        }`}>
                          {statusLabel(date)}
                        </div>
                      </div>

                      <h4 className="text-base font-extrabold text-white leading-tight tracking-wide group-hover:text-rose-300 transition duration-200">
                        {date.title}
                      </h4>
                      <p className="mt-1.5 line-clamp-2 text-sm text-zinc-400">
                        {date.subtitle}
                      </p>

                      <div className="mt-5">
                        <div className="mb-2 flex justify-between text-xs text-zinc-400 font-medium">
                          <span>{date.completed}/{date.total} cartas feitas</span>
                          <span className={prog > 0 ? "text-white font-bold" : ""}>{prog}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                          <div className={`h-full rounded-full bg-gradient-to-r ${date.gradient}`} style={{ width: `${prog}%` }} />
                        </div>
                      </div>

                      {done && (
                        <div className="mt-3.5 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" /> Date Concluído!
                        </div>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Lado Direito: Visualizador de Cartas do Date Ativo */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -25 }}
              transition={{ duration: 0.3 }}
              className={`relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br ${selected.gradient} p-0.5 shadow-2xl`}
            >
              {/* Moldura de vidro interna */}
              <div className="relative min-h-[660px] rounded-[2.4rem] bg-zinc-950/85 p-6 md:p-8 backdrop-blur-xl flex flex-col justify-between">
                
                {/* Cabeçalho do Date */}
                <div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-zinc-300">
                      <Sparkles className="h-3.5 w-3.5 text-yellow-400" /> 
                      {statusLabel(selected)}
                    </div>
                    <div className="rounded-2xl bg-white/10 px-4 py-2 text-sm font-black tracking-wide text-zinc-200">
                      DATE {String(selected.id).padStart(2, "0")}
                    </div>
                  </div>

                  <div className="max-w-xl mt-6">
                    <h3 className="text-3xl font-black tracking-tight md:text-5xl leading-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-300">
                      {selected.title}
                    </h3>
                    <p className="mt-3 text-zinc-400 text-sm md:text-base leading-relaxed">
                      {selected.subtitle}
                    </p>
                  </div>

                  {/* Estatísticas Rápidas */}
                  <div className="mt-8 grid gap-4 grid-cols-3">
                    <Card className="border-white/5 bg-white/5">
                      <CardContent className="p-4 text-center">
                        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Progresso</p>
                        <p className="mt-1 text-2xl font-black text-white">{percent(selected)}%</p>
                      </CardContent>
                    </Card>
                    <Card className="border-white/5 bg-white/5">
                      <CardContent className="p-4 text-center">
                        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Cartas Feitas</p>
                        <p className="mt-1 text-2xl font-black text-rose-400">{selected.completed}/{selected.total}</p>
                      </CardContent>
                    </Card>
                    <Card className="border-white/5 bg-white/5">
                      <CardContent className="p-4 text-center">
                        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Faltam</p>
                        <p className="mt-1 text-2xl font-black text-zinc-300">{selected.total - selected.completed}</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Barra de Progresso Interna */}
                  <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/10 p-0.5">
                    <motion.div
                      className={`h-full rounded-full bg-gradient-to-r ${selected.gradient}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${percent(selected)}%` }}
                    />
                  </div>
                </div>

                {/* Bloco de Exibição da Carta Atual */}
                <motion.div
                  initial={{ rotateY: -6, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  transition={{ type: "spring", damping: 15 }}
                  className="my-8 rounded-[2rem] border border-white/10 bg-white p-6 md:p-8 text-zinc-950 shadow-2xl relative overflow-hidden group min-h-[190px] flex flex-col justify-between"
                >
                  {/* Textura sutil no fundo da carta física */}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(244,63,94,0.08),transparent_50%)] pointer-events-none" />
                  
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-full bg-zinc-950 px-4 py-1 text-xs font-extrabold text-white tracking-wider">
                      CARTA {Math.min(selected.completed + 1, selected.total)} de {selected.total}
                    </span>
                    {selected.completed >= selected.total ? (
                      <CheckCircle2 className="h-6 w-6 text-emerald-500 fill-emerald-500/10" />
                    ) : (
                      <Play className="h-6 w-6 text-rose-500 fill-rose-500" />
                    )}
                  </div>
                  
                  <p className="text-xl md:text-2xl font-black leading-snug text-zinc-900 tracking-tight flex-1 flex items-center">
                    "{currentQuestion}"
                  </p>
                  
                  <p className="mt-4 text-xs font-semibold leading-relaxed text-zinc-500 uppercase tracking-wider">
                    {selected.completed >= selected.total 
                      ? "Jornada maravilhosa! Que tal revisar as perguntas juntos?" 
                      : "Regra: escutem sem julgamentos. Apenas um fala de cada vez."
                    }
                  </p>
                </motion.div>

                {/* Botões de Ação */}
                <div>
                  <div className="flex flex-wrap gap-3">
                    <Button 
                      onClick={completeOneCard} 
                      disabled={selected.completed >= selected.total}
                      className="flex-1 min-w-[180px] rounded-full bg-white hover:bg-zinc-200 text-zinc-950 px-6 py-6 font-bold text-sm tracking-wide shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                    >
                      Carta Respondida
                    </Button>
                    <Button 
                      onClick={markAsDone} 
                      variant="secondary"
                      disabled={selected.completed >= selected.total}
                      className="rounded-full px-6 py-6 font-bold text-sm tracking-wide border border-white/10 bg-white/10 hover:bg-white/20 transition-all duration-300 cursor-pointer"
                    >
                      Concluir Date
                    </Button>
                    <Button 
                      onClick={resetDate} 
                      variant="ghost" 
                      className="rounded-full px-5 py-6 text-zinc-400 hover:text-white hover:bg-white/5 transition-all duration-300 cursor-pointer"
                    >
                      <RotateCcw className="mr-2 h-4 w-4" /> 
                      Reiniciar Date
                    </Button>
                  </div>

                  {/* Linha de progresso visual em formato de círculos clicáveis */}
                  <div className="mt-8 rounded-3xl border border-white/10 bg-black/20 p-5">
                    <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                      Progresso das Cartas deste Date
                    </h4>
                    <div className="grid grid-cols-10 gap-2">
                      {Array.from({ length: selected.total }).map((_, index) => {
                        const active = index < selected.completed;
                        const current = index === selected.completed;
                        return (
                          <div
                            key={index}
                            className={`flex aspect-square items-center justify-center rounded-xl text-xs font-bold transition-all duration-300 ${
                              active 
                                ? "bg-white text-zinc-950 shadow-md" 
                                : current
                                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse"
                                  : "bg-white/5 text-zinc-500"
                            }`}
                          >
                            {active ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}

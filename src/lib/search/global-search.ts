export type GlobalSearchItem = {
  type: "project" | "blog" | "material";
  title: string;
  description: string;
  href: string;
};

export const globalSearchItems: GlobalSearchItem[] = [
  {
    type: "project",
    title: "Alem Tutor",
    description: "AI-тьютор для первокурсников SDU по calculus и discrete math.",
    href: "/projects",
  },
  {
    type: "project",
    title: "Dormly",
    description: "Campus housing, заявки на ремонт и обновления для студентов.",
    href: "/projects",
  },
  {
    type: "project",
    title: "Green Canteen",
    description: "Отслеживание отходов в столовой и система наград.",
    href: "/projects",
  },
  {
    type: "project",
    title: "Qadam AI",
    description: "Практика интервью на казахском языке для начинающих специалистов.",
    href: "/projects",
  },
  {
    type: "blog",
    title: "Как написать питч в одно предложение",
    description: "Короткая рамка для заявки, Demo Day и первой встречи с ментором.",
    href: "/blog/pitch-campus-problem",
  },
  {
    type: "blog",
    title: "Что ищут ревьюеры в первой заявке",
    description: "Реальная боль, честные ограничения и следующий проверяемый шаг.",
    href: "/blog/reviewer-feedback",
  },
  {
    type: "blog",
    title: "От campus-боли к рыночному сигналу",
    description: "Как понять, где локальная боль превращается в повторяемый спрос.",
    href: "/blog/market-signal",
  },
  {
    type: "blog",
    title: "Кейс Dormly: как упаковать бытовую боль",
    description: "Роли, метрики и MVP для студенческой campus-проблемы.",
    href: "/blog/case-dormly",
  },
  {
    type: "material",
    title: "Как описать стартап так, чтобы вас поняли за 30 секунд",
    description: "Positioning, проблема, аудитория, обещание и следующий шаг.",
    href: "/materials",
  },
  {
    type: "material",
    title: "Финансовая грамотность для фаундера",
    description: "CAC, LTV, gross margin, payback и простой P&L.",
    href: "/materials",
  },
  {
    type: "material",
    title: "MVP на современном стеке",
    description: "Landing, auth, database, analytics и feedback loop за первую неделю.",
    href: "/materials",
  },
];

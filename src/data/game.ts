import type { Round, RoundId, Task, TaskLayout } from '../types';

const makeTasks = (
  roundId: RoundId,
  items: Array<{ prompt: string; answer: string; answerNote?: string; layout: TaskLayout; images: string[] }>,
): Task[] =>
  items.map((item, index) => ({
    id: `${roundId}-q${index + 1}`,
    number: index + 1,
    prompt: item.prompt,
    answer: item.answer,
    answerNote: item.answerNote,
    layout: item.layout,
    images: item.images.map((name) => `media/${name}`),
  }));

const commonPrompt = 'Что объединяет эти картинки?';
const formulaPrompt = 'Что получится, если сложить?';
const classicPrompt = 'Что зашифровано?';

export const ROUNDS: Round[] = [
  {
    id: 'r1',
    number: 1,
    title: 'Найди общее',
    kicker: 'Тур 1',
    description: 'Три картинки — одна скрытая связь. Смотрите внимательно и не спешите.',
    color: '#FFD43B',
    color2: '#FF8A2A',
    colorDeep: '#3A1C00',
    icon: 'search',
    musicTitle: 'Разминка чемпионов',
    musicFile: 'audio/round-1.ogg',
    bpm: 124,
    tasks: makeTasks('r1', [
      { prompt: commonPrompt, answer: 'Тупой', layout: 'trio', images: ['image7.jpg', 'image8.jpg', 'image9.jpg'] },
      { prompt: commonPrompt, answer: 'Арена', layout: 'trio', images: ['image10.jpg', 'image11.jpg', 'image12.jpg'] },
      { prompt: commonPrompt, answer: 'Усы', layout: 'trio', images: ['image13.jpg', 'image14.jpg', 'image15.jpg'] },
      { prompt: commonPrompt, answer: 'Крыша', layout: 'trio', images: ['image16.png', 'image17.png', 'image18.png'] },
      { prompt: commonPrompt, answer: 'Среда', layout: 'trio', images: ['image19.jpg', 'image20.jpg', 'image21.jpg'] },
      { prompt: commonPrompt, answer: 'Изображено на деньгах', layout: 'trio', images: ['image22.png', 'image23.png', 'image24.png'] },
      {
        prompt: commonPrompt,
        answer: 'Марки машин',
        answerNote: 'В исходной презентации: «Марки / машин».',
        layout: 'trio',
        images: ['image25.png', 'image26.png', 'image27.jpg'],
      },
    ]),
  },
  {
    id: 'r2',
    number: 2,
    title: 'Формула всего',
    kicker: 'Тур 2',
    description: 'Складываем картинки, как части уравнения, и получаем новое слово.',
    color: '#3EE6FF',
    color2: '#5B7CFF',
    colorDeep: '#031A3A',
    icon: 'calculator',
    musicTitle: 'Плюс на минус',
    musicFile: 'audio/round-2.ogg',
    bpm: 128,
    tasks: makeTasks('r2', [
      { prompt: formulaPrompt, answer: 'Небоскрёб', layout: 'formula2', images: ['image31.jpg', 'image32.jpg'] },
      { prompt: formulaPrompt, answer: 'Свинья', layout: 'formula3', images: ['image34.jpg', 'image35.jpg', 'image36.jpg'] },
      { prompt: formulaPrompt, answer: 'Летучая мышь', layout: 'formula2', images: ['image37.jpg', 'image38.jpg'] },
      { prompt: formulaPrompt, answer: 'Канатоходец', layout: 'formula3', images: ['image39.png', 'image40.png', 'image42.jpg'] },
      { prompt: formulaPrompt, answer: 'Аист', layout: 'formula2', images: ['image43.jpg', 'image44.jpg'] },
      { prompt: formulaPrompt, answer: 'Спутниковая тарелка', layout: 'formula2', images: ['image45.jpg', 'image46.jpg'] },
      { prompt: formulaPrompt, answer: 'Факиры', layout: 'formula2', images: ['image47.jpg', 'image48.jpg'] },
    ]),
  },
  {
    id: 'r3',
    number: 3,
    title: 'Маркетолох',
    kicker: 'Тур 3',
    description: 'Настоящие перлы наружной рекламы. Угадайте, что здесь продают.',
    color: '#FF5CAA',
    color2: '#FF8A5B',
    colorDeep: '#3B0620',
    icon: 'megaphone',
    musicTitle: 'Реклама без пауз',
    musicFile: 'audio/round-3.ogg',
    bpm: 118,
    tasks: makeTasks('r3', [
      { prompt: 'Что предлагают попробовать?', answer: 'Маминых люлей', layout: 'solo', images: ['image51.jpg'] },
      {
        prompt: 'Какое слово пропущено?',
        answer: 'Я и диод!',
        answerNote: 'Пропущенное слово — «Я».',
        layout: 'solo',
        images: ['image52.jpg'],
      },
      { prompt: 'Как называется эта компания?', answer: 'Том Груз', layout: 'solo', images: ['image53.jpg'] },
      { prompt: 'Что нам предлагают отведать?', answer: 'Ухи', layout: 'solo', images: ['image54.jpg'] },
      { prompt: 'Что рекламирует этот постер?', answer: 'Велосипедные шлемы', layout: 'solo', images: ['image55.jpg'] },
      {
        prompt: 'Слоган этой компании связан с сантехникой и с грядущим. Что это?',
        answer: 'Толчок в будущее',
        layout: 'solo',
        images: ['image56.jpg'],
      },
      { prompt: 'Как называется это заведение?', answer: 'Жан Плов Вам Дам', layout: 'solo', images: ['image57.jpg'] },
    ]),
  },
  {
    id: 'r4',
    number: 4,
    title: 'Каламбуря',
    kicker: 'Тур 4',
    description: 'Ребусы, каламбуры и неожиданные сочетания. Чем абсурднее — тем ближе ответ.',
    color: '#B8FF57',
    color2: '#2ED9A2',
    colorDeep: '#062A1E',
    icon: 'pun',
    musicTitle: 'Игра слов',
    musicFile: 'audio/round-4.ogg',
    bpm: 134,
    tasks: makeTasks('r4', [
      { prompt: 'Кто зашифрован?', answer: 'Бурят', layout: 'solo', images: ['image59.jpeg'] },
      { prompt: 'Кто из цирка зашифрован?', answer: 'Дрессировщик', layout: 'duo', images: ['image60.jpg', 'image61.png'] },
      {
        prompt: 'Какое слово пропущено?',
        answer: 'Связали',
        answerNote: 'Полная фраза: «Помогите! Нас связали!»',
        layout: 'solo',
        images: ['image62.jpg'],
      },
      { prompt: 'Какая система изображена?', answer: 'Подсолнечная система', layout: 'solo', images: ['image63.jpg'] },
      { prompt: 'Угадайте ответ Григория', answer: 'Я нарвал', layout: 'solo', images: ['image64.jpg'] },
      { prompt: 'Что здесь не так?', answer: 'Буквальная вселенная', layout: 'solo', images: ['image65.jpeg'] },
      {
        prompt: 'Какое слово пропущено?',
        answer: 'Обезболивающее',
        answerNote: 'В картинке — каламбур: «обейсболивающее».',
        layout: 'solo',
        images: ['image66.jpg'],
      },
      {
        prompt: 'Какое слово пропущено?',
        answer: 'Суженная',
        answerNote: '«Ты — моя суженная» — и одновременно «суженная».',
        layout: 'solo',
        images: ['image67.jpg'],
      },
    ]),
  },
  {
    id: 'r5',
    number: 5,
    title: 'Классика жанра',
    kicker: 'Тур 5',
    description: 'Три картинки, а за ними — крылатая фраза, песня или афоризм.',
    color: '#C09BFF',
    color2: '#FF6EC7',
    colorDeep: '#230B45',
    icon: 'music',
    musicTitle: 'Классика жанра',
    musicFile: 'audio/round-5.ogg',
    bpm: 126,
    tasks: makeTasks('r5', [
      { prompt: classicPrompt, answer: 'Цирк уехал, клоуны остались', layout: 'trio', images: ['image70.jpg', 'image71.jpeg', 'image72.jpeg'] },
      { prompt: classicPrompt, answer: 'Ударить в грязь лицом', layout: 'trio', images: ['image73.png', 'image74.jpg', 'image75.png'] },
      { prompt: classicPrompt, answer: 'Где же ручки, ну где же ваши ручки', layout: 'trio', images: ['image76.jpeg', 'image77.jpg', 'image78.jpeg'] },
      { prompt: classicPrompt, answer: 'Ягодка малинка, о-о-о', layout: 'trio', images: ['image79.jpg', 'image80.jpg', 'image81.png'] },
      { prompt: classicPrompt, answer: 'Я в моменте', layout: 'trio', images: ['image84.jpg', 'image82.png', 'image83.png'] },
      { prompt: classicPrompt, answer: 'Дом дракона', layout: 'duo', images: ['image85.jpg', 'image86.jpeg'] },
      { prompt: classicPrompt, answer: 'Гимн России', layout: 'trio', images: ['image87.jpeg', 'image88.jpeg', 'image89.jpeg'] },
      { prompt: classicPrompt, answer: 'Пьяному море по колено', layout: 'trio', images: ['image90.png', 'image91.jpg', 'image92.jpg'] },
      { prompt: classicPrompt, answer: 'Истина в вине', layout: 'trio', images: ['image93.png', 'image94.png', 'image95.jpg'] },
      { prompt: classicPrompt, answer: 'А горький вкус твоей любви', layout: 'trio', images: ['image96.jpg', 'image97.jpg', 'image98.jpg'] },
      { prompt: classicPrompt, answer: 'Ой мороз, мороз', layout: 'trio', images: ['image99.jpg', 'image100.jpg', 'image100.jpg'] },
      { prompt: classicPrompt, answer: 'В тихом омуте черти водятся', layout: 'trio', images: ['image101.jpg', 'image102.jpg', 'image103.jpg'] },
    ]),
  },
];

export const ROUND_MAP: Record<RoundId, Round> = Object.fromEntries(ROUNDS.map((round) => [round.id, round])) as Record<
  RoundId,
  Round
>;

export const ALL_TASKS: Task[] = ROUNDS.flatMap((round) => round.tasks);

export const TASK_MAP: Record<string, Task> = Object.fromEntries(ALL_TASKS.map((task) => [task.id, task]));

export const TOTAL_TASKS = ALL_TASKS.length;

export function getTask(taskId: string | undefined): Task | undefined {
  return taskId ? TASK_MAP[taskId] : undefined;
}

export function getRound(roundId: RoundId | undefined): Round | undefined {
  return roundId ? ROUND_MAP[roundId] : undefined;
}

export function taskRound(taskId: string): Round | undefined {
  return ROUNDS.find((round) => round.tasks.some((task) => task.id === taskId));
}

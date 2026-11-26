import { SeedSkill } from './types'

export const typescriptSkill: SeedSkill = {
  key: 'typescript',
  name: 'TypeScript: Типизация для продакшена',
  description:
    'Глубокий разбор системы типов: any vs unknown vs never, interface vs type, Discriminated Unions, Type Guards, Generics и Utility Types.',
  order: 4,
  topics: [
    'any vs unknown',
    'interface vs type',
    'Type Narrowing',
    'Generics & Utilities',
  ],
  requiresKeys: ['javascript'],
  modules: [
    {
      name: 'ts-types-any-unknown-interface',
      title: 'any против unknown, never и сравнение interface с type',
      order: 1,
      text: `# Система типов TypeScript: \`any\`, \`unknown\`, \`never\` и \`interface\` vs \`type\`

TypeScript существует только на этапе компиляции (в рантайме браузера типов нет). Его главная задача — поймать ошибки доступа к свойствам и несоответствия контрактов до запуска кода.

---

### 1. \`any\` против \`unknown\` против \`never\`
Это первый вопрос почти на каждом собеседовании по TS:

1. **\`any\` (отключение проверки типов):**
   * Позволяет делать со значением что угодно: вызывать как функцию, обращаться к несуществующим полям, присваивать в любую типизированную переменную.
   * Фактически превращает участок кода обратно в обычный JavaScript и распространяет «дыру» в типах дальше по проекту.
2. **\`unknown\` (типобезопасный «неизвестный» тип):**
   * Как и \`any\`, принимает **любое** значение (например, ответ от внешнего API или \`JSON.parse()\`).
   * **Главное отличие:** TypeScript **запрещает** обращаться к свойствам \`unknown\` или передавать его куда-либо, пока вы явно не проверите и не сузите его тип в рантайме (\`typeof\`, \`instanceof\` или через библиотеку валидации вроде Zod).
3. **\`never\` (пустое множество значений):**
   * Тип для ситуаций, которые **никогда не должны произойти**:
     * Функция, которая всегда выбрасывает ошибку (\`throw new Error()\`) или крутится в бесконечном цикле \`while (true)\`.
     * Ветка \`default\` в \`switch\` для исчерпывающей проверки (**Exhaustive Check**), гарантирующая, что при добавлении нового варианта в \`Union\` компилятор подсветит все необработанные места.

---

### 2. \`interface\` против \`type\`
В 80% случаев они взаимозаменяемы, но между ними есть принципиальные архитектурные различия:

| Возможность | \`interface\` | \`type\` (Type Alias) |
| :--- | :---: | :---: |
| Описание объектов и функций | ✅ Да | ✅ Да |
| Примитивы, \`Union\` (\`a \| b\`), кортежи | ❌ Нет | ✅ **Да** |
| Расширение (наследование) | \`extends\` | Пересечение \`&\` |
| **Declaration Merging** (слияние одноимённых объявлений) | ✅ **Да** | ❌ Ошибка дубликата |
| Mapped Types (\`{ [K in keyof T]: ... }\`) | ❌ Нет | ✅ **Да** |

* **Declaration Merging** полезен при расширении типов сторонних библиотек (например, добавить поле \`role\` в \`Session\` из \`next-auth\`), но в обычном коде проекта может случайно склеить два интерфейса с одинаковым именем. Поэтому в командах обычно договариваются: \`interface\` — для контрактов объектов и пропсов, \`type\` — для \`Union\`, утилит и сложных композиций.`,
      task: 'В чём принципиальная разница между any и unknown, для чего на практике используют тип never (приведите пример Exhaustive Check), и назовите два ключевых отличия между interface и type.',
    },
    {
      name: 'ts-narrowing-and-guards',
      title: 'Union-типы, сужение типов (Type Narrowing) и Type Guards',
      order: 2,
      text: `# Сужение типов (Type Narrowing) и Type Guards

Когда переменная имеет тип объединения (\`Union\`, например \`string | number\`), TypeScript разрешает вызывать только те методы, которые есть у **всех** участников объединения (например, \`.toString()\`). Чтобы получить доступ к методам конкретного типа, нужно **сузить тип (narrowing)**.

---

### 1. Встроенные механизмы сужения типов
* **\`typeof x === 'string'\`** — работает для примитивов (\`string\`, \`number\`, \`boolean\`, \`symbol\`, \`undefined\`, \`function\`).
* **\`x instanceof Date\`** — проверяет принадлежность к классу через цепочку прототипов.
* **Оператор \`'role' in user\`** — проверяет наличие свойства в объекте, разделяя два разных интерфейса.
* **Проверка на истинность (Truthiness):** \`if (user)\` отсекает \`null\` и \`undefined\`.

---

### 2. Discriminated Unions (Размеченные объединения) — лучший паттерн TS
Вместо одного интерфейса с кучей опциональных полей (\`data?: T; error?: string; isLoading: boolean\`), где легко получить невозможную комбинацию состояний, используют \`Union\` с общим литеральным полем-дискриминантом (\`status\`):

\`\`\`typescript
type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string }

function renderState(state: RequestState<string[]>) {
  switch (state.status) {
    case 'idle':
      return 'Ожидание запуска'
    case 'loading':
      return 'Загрузка...'
    case 'success':
      // Здесь TS точно знает, что поле data существует и имеет тип string[]
      return \`Загружено элементов: \${state.data.length}\`
    case 'error':
      // А здесь точно доступно поле error: string
      return \`Ошибка: \${state.error}\`
  }
}
\`\`\`

---

### 3. Пользовательские Type Guards (\`param is Type\`)
Когда встроенных проверок недостаточно (например, при фильтрации массива \`(User | null)[]\` или проверке ответа сервера), пишут функцию-предикат:

\`\`\`typescript
interface Admin {
  role: 'ADMIN'
  permissions: string[]
}

function isAdmin(user: unknown): user is Admin {
  return (
    typeof user === 'object' &&
    user !== null &&
    'role' in user &&
    (user as Admin).role === 'ADMIN'
  )
}
\`\`\`
Ключевая часть — возвращаемый тип **\`user is Admin\`**: если функция вернёт \`true\`, внутри ветки \`if (isAdmin(data))\` TypeScript автоматически приведёт \`data\` к типу \`Admin\`.`,
      task: 'Почему паттерн Discriminated Union лучше интерфейса с множеством опциональных полей (data?, error?), и как работает возвращаемый тип "value is SomeType" в пользовательском Type Guard?',
    },
    {
      name: 'ts-generics-and-utility-types',
      title: 'Generics (Обобщения) и встроенные Utility Types',
      order: 3,
      text: `# Generics (Обобщения) и Utility Types

---

### 1. Зачем нужны Generics (\`<T>\`)
**Generics** — это «переменные для типов». Они позволяют написать функцию, класс или React-компонент один раз так, чтобы он работал с разными типами данных, **не теряя информацию о конкретном типе** (в отличие от \`any\`).

\`\`\`typescript
// K extends keyof T гарантирует, что передать можно ТОЛЬКО существующий ключ объекта T
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key]
}

const user = { id: 1, name: 'Elena', isAdmin: true }
const userName = getProperty(user, 'name') // тип автоматически выведен как string!
// getProperty(user, 'age') -> Ошибка компиляции: ключа 'age' нет в user
\`\`\`

---

### 2. Главные Utility Types, которые спрашивают на собеседовании
TypeScript поставляется с набором встроенных типовых трансформаций:

\`\`\`typescript
interface User {
  id: string
  name: string
  email: string
  passwordHash: string
  role: 'USER' | 'ADMIN'
}
\`\`\`

1. **\`Partial<T>\`** — делает **все** свойства \`T\` опциональными (\`?\`). Незаменим для функций частичного обновления: \`function updateUser(id: string, data: Partial<User>)\`.
2. **\`Required<T>\`** — противоположность \`Partial\`, делает все опциональные поля обязательными.
3. **\`Readonly<T>\`** — запрещает мутацию свойств верхнего уровня объекта.
4. **\`Pick<T, K>\`** — создаёт новый тип, **выбирая** из \`T\` только перечисленные ключи:
   \`type UserPreview = Pick<User, 'id' | 'name'>\`
5. **\`Omit<T, K>\`** — создаёт новый тип, **исключая** указанные ключи (идеально для DTO, отправляемых на клиент):
   \`type PublicUser = Omit<User, 'passwordHash'>\`
6. **\`Record<K, V>\`** — описывает объект-словарь, где все ключи имеют тип \`K\`, а значения — тип \`V\`:
   \`type RoleLabels = Record<User['role'], string>\` (обяжет описать и \`USER\`, и \`ADMIN\`).
7. **\`ReturnType<typeof fn>\`** и **\`Awaited<Promise<T>>\`** — позволяют извлекать тип результата из существующей функции или промиса без дублирования интерфейсов.`,
      task: 'Объясните на примере, зачем в дженерике пишут ограничение <T, K extends keyof T>, и сравните утилиты Pick<T, K>, Omit<T, K>, Partial<T> и Record<K, V>.',
    },
  ],
}

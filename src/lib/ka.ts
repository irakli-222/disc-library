/** All website texts (Georgian) */
export const ka = {
  title: 'PS5/XBOX დისკების ბიბლიოთეკა',
  subtitle: 'ათხოვეთ, აჩუქეთ ან გაცვალეთ თქვენი PlayStation და Xbox დისკები კოლეგებთან.',
  addDisc: 'დისკის დამატება',
  changeName: 'სახელის შეცვლა',
  hello: 'გამარჯობა,',

  counters: { total: 'სულ', shelf: 'თაროზე', loan: 'ნათხოვარი', give: 'საჩუქრად' },

  search: 'მოძებნე თამაში ან მფლობელი…',
  filters: {
    all: 'ყველა',
    shelf: 'თაროზე',
    lend: 'სათხოვრად',
    give: 'საჩუქრად',
    swap: 'გასაცვლელად',
    loan: 'ნათხოვარი',
    ps: 'PlayStation',
    xbox: 'Xbox',
  },
  empty: 'დისკები ვერ მოიძებნა',
  emptyAll: 'თარო ჯერ ცარიელია — დაამატე პირველი დისკი!',

  platform: { ps5: 'PS5', ps4: 'PS4', 'xbox-series': 'Xbox Series X|S', 'xbox-one': 'Xbox One' },
  type: { lend: 'სათხოვრად', give: 'საჩუქრად', swap: 'გასაცვლელად' },
  condition: { 'like-new': 'როგორც ახალი', good: 'კარგი', scratched: 'გაკაწრული, მაგრამ მუშაობს' },

  owner: 'მფლობელი',
  wants: 'სანაცვლოდ უნდა:',
  note: 'შენიშვნა:',
  waitlist: 'რიგში:',
  wanted: 'უნდათ:',

  status: {
    available: 'თაროზეა',
    out: (holder: string) => `ახლა აქვს: ${holder}`,
    days: (n: number) => (n === 0 ? 'დღეს წაიღო' : `${n} დღეა`),
    firstInLine: (name: string) => `რიგში პირველია: ${name}`,
    given: (holder: string) => `გაჩუქდა: ${holder}`,
    swapped: (holder: string) => `გაიცვალა: ${holder}`,
  },

  actions: {
    borrow: 'ვითხოვებ',
    return: 'დავაბრუნე',
    back: 'დამიბრუნდა',
    join: 'რიგში ჩადგომა',
    leave: 'რიგიდან გასვლა',
    want: 'მინდა',
    unwant: 'აღარ მინდა',
    give: (name: string) => `გადაცემა → ${name}`,
    edit: 'რედაქტირება',
    delete: 'წაშლა',
    confirmDelete: 'წავშალო?',
    yesDelete: 'დიახ, წაშალე',
    cancel: 'გაუქმება',
  },

  nameModal: {
    title: 'როგორ გქვია?',
    text: 'სახელი გამოჩნდება შენს დისკებზე და რიგებში. პაროლი არ სჭირდება.',
    placeholder: 'სახელი და გვარი',
    save: 'შენახვა',
  },

  form: {
    addTitle: 'ახალი დისკი',
    editTitle: 'დისკის რედაქტირება',
    game: 'თამაში',
    gamePlaceholder: 'მაგ. EA Sports FC 26',
    platform: 'პლატფორმა',
    condition: 'მდგომარეობა',
    type: 'რას აპირებ?',
    typeHint: { lend: 'ვათხოვებ', give: 'ვაჩუქებ', swap: 'გავცვლი' },
    wants: 'რაში გაცვლიდი?',
    wantsPlaceholder: 'მაგ. GTA VI ან ნებისმიერი რბოლა',
    note: 'შენიშვნა',
    notePlaceholder: 'მაგ. ყუთი არ აქვს',
    save: 'შენახვა',
  },

  errors: {
    name: 'ჯერ შენი სახელი შეიყვანე.',
    invalid: 'შეავსე ყველა სავალდებულო ველი.',
    missing: 'ეს დისკი უკვე წაშლილია.',
    forbidden: 'ამის გაკეთება მხოლოდ მფლობელს შეუძლია.',
    stale: 'სანამ ფიქრობდი, ვიღაცამ უკვე შეცვალა. სია განახლდა.',
    'on-loan': 'ტიპს ვერ შეცვლი, სანამ დისკი სხვასთანაა.',
    server: 'რაღაც ვერ გამოვიდა. სცადე თავიდან.',
  } as Record<string, string>,
}

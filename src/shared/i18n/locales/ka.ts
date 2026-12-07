// Georgian is the main language and the source of truth for translation keys.
export const ka = {
  common: {
    appName: 'Zano Outlet',
    back: 'უკან',
    close: 'დახურვა',
    or: 'ან',
    genericError: 'რაღაც შეცდომა მოხდა. სცადეთ თავიდან.',
  },
  tabs: {
    home: 'მთავარი',
    catalog: 'კატალოგი',
    wishlist: 'სურვილები',
    cart: 'კალათა',
    profile: 'პროფილი',
  },
  home: {
    search: 'ძიება',
    gender: {
      women: 'ქალი',
      men: 'კაცი',
    },
    bannerCta: 'ნახვა',
    rails: {
      discounts: 'ყველაზე დიდი ფასდაკლება',
      newest: 'ახალი კოლექციები',
    },
    seeAll: 'ყველა',
    sortedBy: {
      discounts: 'დალაგებულია ფასდაკლებით',
      newest: 'დალაგებულია სიახლით',
    },
    wishlist: 'სურვილების სია',
    error: {
      title: 'ვერ ჩაიტვირთა',
      message: 'შეამოწმე ინტერნეტ კავშირი და სცადე თავიდან.',
      retry: 'თავიდან ცდა',
    },
    signInSheet: {
      title: 'შეინახე მოწონებული',
      message:
        'სურვილების სიაში დასამატებლად შედი ანგარიშში. პაროლი საჭირო არ არის.',
      signIn: 'შესვლა',
      notNow: 'ახლა არა',
    },
  },
  catalog: {
    title: 'კატალოგი',
    all: 'ყველა',
    filter: 'ფილტრი',
    sort: 'დალაგება',
    productCount_one: '{{count}} პროდუქტი',
    productCount_other: '{{count}} პროდუქტი',
    sorts: {
      newest: 'ახალი',
      discount: 'ყველაზე დიდი ფასდაკლება',
      priceAsc: 'ფასი: ზრდადობით',
      priceDesc: 'ფასი: კლებადობით',
    },
    sortsShort: {
      newest: 'ახალი',
      discount: 'ფასდაკლება',
      priceAsc: 'ფასი ↑',
      priceDesc: 'ფასი ↓',
    },
    filterSheet: {
      category: 'კატეგორია',
      brand: 'ბრენდი',
      clear: 'გასუფთავება',
      show: 'ჩვენება ({{count}})',
      showLoading: 'ჩვენება',
    },
    search: {
      open: 'პროდუქტის ძებნა',
      placeholder: 'ბრენდი ან დასახელება',
      clear: 'ძებნის გასუფთავება',
      scrollTop: 'ზემოთ ასვლა',
      moreFromBrand_one: '+{{count}} სხვა ამ ბრენდიდან',
      moreFromBrand_other: '+{{count}} სხვა ამ ბრენდიდან',
    },
    noResults: {
      title: 'ვერაფერი მოიძებნა',
      message: 'ამ ფილტრებით პროდუქტი არ არის. სცადე სხვა კატეგორია ან ბრენდი.',
      clear: 'ფილტრების გასუფთავება',
    },
  },
  product: {
    photo: 'ფოტო {{index}} / {{count}}',
    size: 'ზომა',
    chooseSize: 'აირჩიე ზომა',
    soldOut: '{{size}}, ამოიწურა',
    description: 'აღწერა',
    addToCart: 'კალათაში დამატება',
    soldOutButton: 'ამოიწურა',
    addedSheet: {
      title: 'კალათაში დაემატა',
      viewCart: 'კალათის ნახვა ({{count}})',
      continue: 'შოპინგის გაგრძელება',
    },
    unavailable: {
      title: 'პროდუქტი აღარ არის',
      message: 'ეს პროდუქტი გაიყიდა ან აღარ იყიდება.',
      back: 'უკან დაბრუნება',
    },
  },
  wishlist: {
    title: 'სურვილები',
    itemCount_one: '{{count}} ნივთი',
    itemCount_other: '{{count}} ნივთი',
    empty: {
      title: 'სურვილების სია ცარიელია',
      message: 'შეინახე მოწონებული ნივთები გულზე დაჭერით და აქ იპოვი.',
      startShopping: 'დაიწყე შოპინგი',
    },
  },
  cart: {
    title: 'კალათა',
    itemCount_one: '{{count}} ნივთი',
    itemCount_other: '{{count}} ნივთი',
    size: 'ზომა: {{size}}',
    remove: 'წაშლა',
    quantity: 'რაოდენობა',
    decrease: 'შემცირება',
    increase: 'გაზრდა',
    soldOut: 'მარაგში აღარ არის',
    soldOutNote: 'მარაგში არარსებული ნივთები ჯამში არ ითვლება.',
    summary: {
      title: 'შეკვეთის ჯამი',
      items: 'ნივთები ({{count}})',
      discount: 'ფასდაკლება',
      delivery: 'მიწოდება',
      deliveryLater: 'გაფორმებისას',
      total: 'სულ',
    },
    checkout: 'შეკვეთის გაფორმება',
    empty: {
      title: 'კალათა ცარიელია',
      message: 'აირჩიე ზომა ნივთის გვერდზე და დაამატე კალათაში.',
      startShopping: 'დაიწყე შოპინგი',
      viewWishlist: 'სურვილების ნახვა',
    },
    signInSheet: {
      title: 'დაამატე კალათაში',
      message: 'კალათის გამოსაყენებლად შედით ანგარიშზე. პაროლი არ გჭირდება.',
    },
    addError: 'კალათაში დამატება ვერ მოხერხდა. სცადე ხელახლა.',
  },
  profile: {
    title: 'პროფილი',
    edit: 'პროფილის რედაქტირება',
    noName: 'სახელი არ არის მითითებული',
    version: 'ვერსია {{version}}',
    groups: {
      account: 'ჩემი ანგარიში',
      settings: 'პარამეტრები',
      help: 'დახმარება',
    },
    rows: {
      orders: 'ჩემი შეკვეთები',
      wishlist: 'სურვილები',
      language: 'ენა',
      call: 'დაგვირეკეთ',
      contact: 'დაგვიკავშირდით',
      privacy: 'კონფიდენციალურობის პოლიტიკა',
      terms: 'მოხმარების წესები',
    },
    languages: {
      ka: 'ქართული',
      en: 'English',
    },
    languageSheet: {
      title: 'ენა',
      done: 'მზადაა',
    },
    editForm: {
      firstName: 'სახელი',
      lastName: 'გვარი',
      phone: 'ტელეფონი',
      phonePlaceholder: '5XX XX XX XX',
      email: 'ელ-ფოსტა',
      emailHint: 'ელ-ფოსტით შედიხარ ანგარიშზე, ამიტომ მისი შეცვლა არ შეიძლება.',
      save: 'შენახვა',
      saved: 'შენახულია',
      invalidPhone: 'შეიყვანე სწორი ტელეფონის ნომერი',
    },
    deleteAccount: 'ანგარიშის წაშლა',
    deleteAccountSheet: {
      title: 'წავშალოთ ანგარიში?',
      message:
        'შენი პროფილი, კალათა და სურვილები სამუდამოდ წაიშლება. ამ მოქმედების გაუქმება შეუძლებელია.',
      confirm: 'ანგარიშის წაშლა',
      cancel: 'გაუქმება',
    },
    signOutSheet: {
      title: 'გსურს გასვლა?',
      message:
        'შენი სურვილები ანგარიშზე რჩება. ნებისმიერ დროს შეგიძლია ისევ შეხვიდე.',
      confirm: 'გასვლა',
      cancel: 'გაუქმება',
    },
  },
  checkout: {
    title: 'შეკვეთის გაფორმება',
    method: 'მიღების მეთოდი',
    contact: 'საკონტაქტო ინფორმაცია',
    name: 'სახელი და გვარი',
    city: 'ქალაქი / სოფელი',
    street: 'ქუჩა, სახლი, ბინა',
    courierTime: 'Smart Express · ჩვეულებრივ 2 დღეში',
    note: 'კომენტარი (არასავალდებულო)',
    remember: 'მონაცემების შენახვა შემდეგი შეკვეთისთვის',
    payment: 'გადახდა',
    transferHint:
      'ანგარიშის ნომერს შეკვეთის შემდეგ ნახავ. გადასარიცხად 3 დღე გაქვს.',
    freeHint: 'კიდევ {{amount}} და მიწოდება უფასო იქნება',
    place: 'შეკვეთა · {{total}}',
    required: 'შეავსე ეს ველი',
    invalidPhone: 'შეიყვანე ქართული მობილურის ნომერი (5XX XX XX XX)',
    fixFields: 'შეამოწმე მონიშნული ველები',
    errors: {
      insufficient_stock:
        'ზოგიერთი ნივთი ამ რაოდენობით მარაგში აღარ არის. შეამცირე რაოდენობა კალათაში.',
      total_changed:
        'ფასი ან მარაგი შეიცვალა. გადაამოწმე ჯამი და სცადე თავიდან.',
      empty_cart: 'კალათაში შესაკვეთი ნივთი არ არის.',
      too_many_open_orders:
        'უკვე გაქვს 3 დაუდასტურებელი შეკვეთა. დაგვიკავშირდი.',
      unknown:
        'შეკვეთა ვერ გაფორმდა. შეამოწმე „ჩემი შეკვეთები“ და სცადე თავიდან.',
    },
  },
  orders: {
    title: 'ჩემი შეკვეთები',
    empty: 'შეკვეთები ჯერ არ გაქვს.',
    notFound: 'შეკვეთა ვერ მოიძებნა.',
    number: 'შეკვეთა №{{number}}',
    quantity: '{{quantity}} ცალი',
    goods: 'ნივთები',
    free: 'უფასო',
    help: 'გაუქმებისთვის ან კითხვებისთვის დაგვირეკე: {{phone}} ({{hours}})',
    status: {
      new: 'ახალი',
      confirmed: 'დადასტურებული',
      shipped: 'გაგზავნილი',
      delivered: 'მიტანილი',
      cancelled: 'გაუქმებული',
    },
    method: {
      courier: 'კურიერი',
      pickup: 'მაღაზიიდან გატანა',
    },
    payment: {
      bank_transfer: 'საბანკო გადარიცხვა',
      cash_in_store: 'ნაღდი ფული მაღაზიაში',
      card_in_store: 'ბარათი მაღაზიაში',
    },
    transfer: {
      recipient: 'მიმღები',
      iban: 'IBAN',
      amount: 'თანხა',
      reference: 'დანიშნულება',
    },
    placed: {
      title: 'შეკვეთა მიღებულია',
      call: 'დასადასტურებლად დაგირეკავთ, ჩვეულებრივ 1 საათში (მაქსიმუმ 12 საათში).',
      transferNote:
        'გადარიცხე 3 დღის განმავლობაში, თორემ შეკვეთა გაუქმდება. მიწოდება ჩვეულებრივ 2 დღე გრძელდება.',
      address: 'გატანის მისამართი',
      questions: 'კითხვები:',
      viewOrder: 'შეკვეთის ნახვა',
      home: 'მთავარზე დაბრუნება',
    },
  },
  store: {
    pickupAddress: 'ნიკეას ქუჩა 58, ქუთაისი',
    hours: 'ყოველდღე 09:00–22:00',
  },
  input: {
    showPassword: 'პაროლის ჩვენება',
    hidePassword: 'პაროლის დამალვა',
  },
  auth: {
    signOut: 'გასვლა',
    welcome: {
      title: 'კეთილი იყოს თქვენი მობრძანება Zano Outlet-ში',
      subtitle:
        'შედით ან შექმენით ანგარიში ერთი ნაბიჯით. პაროლი საჭირო არ არის.',
      continueWithApple: 'გაგრძელება Apple-ით',
      continueWithGoogle: 'გაგრძელება Google-ით',
      browseAsGuest: 'დათვალიერება შესვლის გარეშე',
      continueWithEmail: 'გაგრძელება ელფოსტით',
      legal:
        'გაგრძელებით ეთანხმებით ჩვენს <terms>წესებს</terms> და <privacy>კონფიდენციალურობის პოლიტიკას</privacy>.',
    },
    signInGate: {
      title: 'შედით ანგარიშზე',
      signIn: 'შესვლა',
      cart: 'კალათის გამოსაყენებლად შედით ანგარიშზე.',
      profile: 'შედით, რომ ნახოთ თქვენი პროფილი და შეკვეთები.',
      wishlist:
        'შედით, რომ შეინახოთ მოწონებული ნივთები და ნახოთ ისინი ნებისმიერ მოწყობილობაზე.',
    },
    email: {
      title: 'რა არის თქვენი ელფოსტა?',
      subtitle:
        'გამოგიგზავნით 6-ნიშნა კოდს. ახალი ხართ? ანგარიშს ავტომატურად შეგიქმნით.',
      label: 'ელფოსტა',
      placeholder: 'you@example.com',
      sendCode: 'კოდის გაგზავნა',
    },
    code: {
      title: 'შეამოწმეთ ელფოსტა',
      subtitle:
        'შეიყვანეთ 6-ნიშნა კოდი, რომელიც გამოგიგზავნეთ მისამართზე {{email}}.',
      label: '6-ნიშნა კოდი',
      noCode: 'არ მიგიღიათ?',
      resend: 'კოდის ხელახლა გაგზავნა',
      continue: 'გაგრძელება',
      codeResent: 'ახალი კოდი გამოგიგზავნეთ.',
    },
    errors: {
      invalidEmail: 'შეიყვანეთ სწორი ელფოსტის მისამართი',
      invalidCode: 'კოდი არასწორია ან ვადა გაუვიდა',
      rateLimited: 'ძალიან ბევრი მცდელობაა. ცოტა ხანში სცადეთ.',
      network: 'ინტერნეტთან კავშირი ვერ მოხერხდა. შეამოწმეთ კავშირი.',
      googleUnavailable: 'Google-ით შესვლა ამ მოწყობილობაზე მიუწვდომელია.',
      unknown: 'რაღაც შეცდომა მოხდა. სცადეთ თავიდან.',
    },
  },
} as const;

type Strings<T> = {
  [K in keyof T]: T[K] extends string ? string : Strings<T[K]>;
};

// Every other language must provide exactly the same keys as Georgian.
export type Translation = Strings<typeof ka>;

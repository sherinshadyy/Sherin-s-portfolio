/* ==========================================================================
   SHERIN'S PORTFOLIO — CONTENT FILE
   --------------------------------------------------------------------------
   Everything you'll want to edit lives in this one file:
   text, links, image paths, project details and the project password.

   • To swap a photo: drop the new file into /images and change its path here
     (or just overwrite the existing file with the same name).
   • If an image path is empty "" or the file is missing, the site shows a
     clearly labelled PHOTO PLACEHOLDER instead, so nothing breaks.
   • Lines marked  // ✎ EDIT ME  are placeholders waiting for your details.
   ========================================================================== */

window.PORTFOLIO = {
  owner: {
    name: "Sherin Shady",
    title: "Web Developer",
  },

  /* Password visitors type on the Shopify password page of the unpublished stores (FEHE & Flash) */
  storePassword: "elevate",

  contact: {
    email: "sherinshady90@gmail.com",
    instagramHandle: "@elevate.egp",
    instagramUrl: "https://www.instagram.com/elevate.egp/",
    tiktokHandle: "@elevate.egp",
    tiktokUrl: "https://www.tiktok.com/@elevate.egp",
  },

  business: {
    name: "Elevate.egp",
    url: "https://elevate-egp.vercel.app",
    urlLabel: "elevate-egp.vercel.app",
  },

  images: {
    /* PHOTO PLACEHOLDER 1 — Graduation photo (Chapter 1 polaroid) */
    graduation: "images/about/graduation.jpg",
    /* Optional extra graduation photo for Chapter 2 — leave "" to show the placeholder */
    graduationExtra: "", // ✎ EDIT ME (optional) e.g. "images/about/graduation-2.jpg"
    /* PHOTO PLACEHOLDER 2 — Elevate.egp business photo (Chapter 3) */
    elevateBusiness: "images/about/elevate-business.jpg",
  },

  education: {
    school: "Nile University",
    degree: "Bachelor's Degree in Computer Science",
    years: "2022–2026",
  },

  /* ------------------------------------------------------------------------
     PROJECTS — Chapter 4. Order here = order in the book.
     placeholder : the label shown if the image is missing
     url         : website link — tapping the card opens it ("" = "link coming soon")
     unpublished : true = shows the "unpublished · password: elevate" note
     (role / tools / about are kept for future case-study pages; not shown yet)
     ------------------------------------------------------------------------ */
  projects: [
    {
      id: "seje",
      name: "SEJÈ",
      placeholder: "PHOTO PLACEHOLDER 3 — SEJÈ",
      image: "images/projects/seje.jpg",
      imageAlt: "SEJÈ logo in gold lettering on a navy background",
      lede: "A website for the brand SEJÈ, designed and built through Elevate.egp.",
      role: "Website design & development (through Elevate.egp)",
      tools: [], // ✎ EDIT ME e.g. ["Shopify", "Liquid", "CSS"]
      url: "https://sejeeg.myshopify.com/",
      about: "", // ✎ EDIT ME case-study text
    },
    {
      id: "elevate",
      name: "Elevate.egp",
      placeholder: "PHOTO PLACEHOLDER 4 — Elevate.egp",
      image: "images/projects/elevate.jpg", // ✎ swap for a website screenshot if you like
      imageAlt: "The Elevate logo in gold script on a cream background",
      lede: "The website for my own business — where clients can browse Elevate's website packages.",
      role: "Founder, designer & developer",
      tools: [], // ✎ EDIT ME
      url: "https://elevate-egp.vercel.app",
      about: "", // ✎ EDIT ME
    },
    {
      id: "elmanzalawy",
      name: "Elmanzalawy",
      placeholder: "PHOTO PLACEHOLDER 5 — Elmanzalawy",
      image: "images/projects/elmanzalawy.jpg",
      imageAlt: "Elmanzalawy brand flyer in green with hay bales and fields",
      lede: "A website for Elmanzalawy, an animal-feed trading company.",
      role: "Website design & development (through Elevate.egp)",
      tools: [], // ✎ EDIT ME
      url: "https://elmanzlawyfeed.vercel.app/",
      about: "", // ✎ EDIT ME
    },
    {
      id: "aure",
      name: "AURÉ",
      placeholder: "PHOTO PLACEHOLDER 6 — AURE",
      image: "images/projects/aure.png",
      imageAlt: "Auré Home logo in burgundy on a round pink badge",
      lede: "A website for Auré Home.",
      role: "Website design & development (through Elevate.egp)",
      tools: [], // ✎ EDIT ME
      url: "https://aure-eg.myshopify.com/",
      about: "", // ✎ EDIT ME
    },
    {
      id: "little-rainbow",
      name: "Little Rainbow",
      placeholder: "PHOTO PLACEHOLDER 7 — Little Rainbow",
      image: "images/projects/little-rainbow.jpg",
      imageAlt: "Little Rainbow logo — a pastel rainbow with bear ears, 'for mamas & little loves'",
      lede: "A website for Little Rainbow — “for mamas & little loves”.",
      role: "Website design & development (through Elevate.egp)",
      tools: [], // ✎ EDIT ME
      url: "https://littlerainbow-eg.myshopify.com/",
      about: "", // ✎ EDIT ME
    },
    {
      id: "fehe",
      name: "FEHE",
      placeholder: "PHOTO PLACEHOLDER 8 — FEHE",
      image: "images/projects/fehe.jpg",
      imageAlt: "/fehe/ beauty products — lip and cheek tints — lined up on glass shelves",
      lede: "A Shopify store concept for the beauty brand /fehe/.",
      role: "Store design & development",
      tools: ["Shopify"], // ✎ EDIT ME add more
      url: "https://fehe-tsnudyq4.myshopify.com/",
      about: "", // ✎ EDIT ME
      unpublished: true,
    },
    {
      id: "flash",
      name: "Flash",
      placeholder: "PHOTO PLACEHOLDER 9 — Flash",
      image: "images/projects/flash.jpg",
      imageAlt: "Colourful KLIK film cameras arranged on a striped background",
      lede: "A store concept with a playful, colourful look.",
      role: "Store design & development",
      tools: [], // ✎ EDIT ME
      url: "https://summer-fridays-rbpsct7r.myshopify.com/password",
      about: "", // ✎ EDIT ME
      unpublished: true,
    },
  ],

  /* Chapter 5 — skills */
  skills: {
    web: [
      "Responsive Web Design", "Frontend Development", "UI Implementation",
      "Website Optimization", "Cross-Browser Compatibility",
    ],
    /* "My specialty" — each skill listed once */
    specialty: [
      "HTML", "CSS", "JavaScript", "Liquid",
      "Shopify Store Setup", "Theme Customization", "Custom Sections", "Templates",
      "Metafields", "Dynamic Content", "Product Pages", "Collection Pages", "Cart",
      "Navigation & Menus", "Checkout & Payments", "App Integration",
    ],
    design: [
      "Website Layout Design", "UI/UX Implementation", "Brand-Based Website Design",
      "Typography and Color Systems", "Mobile-First Design", "User-Friendly Navigation",
      "Website Customization",
    ],
  },
};

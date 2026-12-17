// Sample menus. Prices and approximate costs per person are in rupees.
function menuItem(id, category, name, price, veg, description) {
  return { id, name, description, price, veg, category, image: 'plates/' + id };
}

const restaurants = [
  {
    id: "handi", name: "The Dum Handi", cuisines: ["Biryani", "Hyderabadi", "Mughlai"],
    rating: 4.5, minutes: 28, cost: 300, image: "biryani",
    menu: [
      menuItem("chickendum", "biryani", "Hyderabadi Chicken Dum Biryani", 289, false,
        "Marinated chicken slow-cooked under saffron rice, served with mirchi ka salan."),
      menuItem("muttondum", "biryani", "Mutton Dum Biryani", 379, false,
        "Tender bone-in mutton layered with basmati, browned onions and fresh mint."),
      menuItem("paneerdum", "biryani", "Paneer Tikka Biryani", 249, true,
        "Charred paneer cubes and fragrant basmati with cucumber raita on the side."),
      menuItem("eggdum", "biryani", "Masala Egg Biryani", 199, false,
        "Two masala-coated eggs tucked into spiced rice with crispy onions."),
      menuItem("vegdum", "biryani", "Subz Dum Biryani", 219, true,
        "Carrots, beans, cauliflower and peas steamed with whole spices and basmati."),
      menuItem("korma", "north", "Chicken Korma with Rumali Roti", 279, false,
        "Rich cashew and onion gravy with chicken and two soft rumali rotis.")
    ]
  },
  {
    id: "crust", name: "Crust & Co.", cuisines: ["Pizza", "Italian", "Pasta"],
    rating: 4.3, minutes: 32, cost: 350, image: "pizza",
    menu: [
      menuItem("margherita", "pizza", "Classic Margherita", 249, true,
        "Fresh basil, mozzarella and crushed tomatoes on a blistered thin crust."),
      menuItem("paneerpizza", "pizza", "Smoky Paneer Tikka Pizza", 339, true,
        "Tandoori paneer, sweet onion and capsicum over a spicy tomato base."),
      menuItem("pepperoni", "pizza", "Chicken Pepperoni Pizza", 379, false,
        "Crisp-edged chicken pepperoni with mozzarella and a sprinkle of oregano."),
      menuItem("gardenpizza", "pizza", "Garden Veggie Pizza", 299, true,
        "Bell peppers, sweet corn, olives and mushrooms on a hand-stretched base."),
      menuItem("bbqpizza", "pizza", "Barbecue Chicken Pizza", 359, false,
        "Smoky pulled chicken, caramelised onions and a drizzle of barbecue sauce."),
      menuItem("pestopasta", "pasta", "Basil Pesto Penne", 279, true,
        "Penne tossed in fresh basil pesto with cherry tomatoes and toasted walnuts.")
    ]
  },
  {
    id: "bun", name: "Bun Theory", cuisines: ["Burgers", "American", "Fast Food"],
    rating: 4.2, minutes: 22, cost: 200, image: "burger",
    menu: [
      menuItem("crunch", "burger", "Crispy Chicken Burger", 219, false,
        "Buttermilk fried chicken, crunchy slaw and garlic mayo in a toasted bun."),
      menuItem("tikki", "burger", "Aloo Tikki Burger", 119, true,
        "Crispy spiced potato patty with onion, tomato and tangy mint chutney."),
      menuItem("paneerburger", "burger", "Fiery Paneer Burger", 189, true,
        "A thick crumbed paneer patty with jalapeños and smoky chilli mayo."),
      menuItem("doubleburger", "burger", "Double Chicken Cheeseburger", 299, false,
        "Two grilled chicken patties stacked with melted cheddar, pickles and mustard."),
      menuItem("shroomburger", "burger", "Mushroom Melt Burger", 199, true,
        "Garlic mushrooms, a bean patty and melted cheese on a sesame bun."),
      menuItem("grillclub", "sandwich", "Grilled Chicken Club", 229, false,
        "Three layers of toast with grilled chicken, lettuce, tomato and herb mayo.")
    ]
  },
  {
    id: "tiffin", name: "Tiffin Thindi", cuisines: ["South Indian", "Dosa", "Breakfast"],
    rating: 4.7, minutes: 18, cost: 150, image: "dosa",
    menu: [
      menuItem("masala", "dosa", "Benne Masala Dosa", 139, true,
        "A buttery golden dosa folded around mustard-tempered potato masala."),
      menuItem("mysore", "dosa", "Mysore Masala Dosa", 159, true,
        "Crisp dosa smeared with fiery red chutney and filled with potatoes."),
      menuItem("podi", "dosa", "Ghee Podi Dosa", 149, true,
        "Roasted lentil spice powder and fragrant ghee over a paper-thin dosa."),
      menuItem("rava", "dosa", "Onion Rava Dosa", 149, true,
        "Lacy semolina dosa with diced onions, cumin and fresh green chilli."),
      menuItem("setdosa", "dosa", "Set Dosa with Sagu", 129, true,
        "Three fluffy dosas with coconut chutney and mildly spiced vegetable sagu.")
    ]
  },
  {
    id: "steam", name: "Momo Gully", cuisines: ["Momos", "Tibetan", "Chinese"],
    rating: 3.9, minutes: 24, cost: 180, image: "momos",
    menu: [
      menuItem("steamedveg", "momos", "Steamed Veg Momos", 129, true,
        "Six delicate dumplings filled with cabbage, carrots, ginger and spring onion."),
      menuItem("steamedchicken", "momos", "Steamed Chicken Momos", 169, false,
        "Six juicy minced chicken dumplings with a punchy red chilli dip."),
      menuItem("tandoorimomos", "momos", "Tandoori Paneer Momos", 189, true,
        "Six paneer dumplings roasted in a smoky yoghurt marinade with mint chutney."),
      menuItem("kurkure", "momos", "Crunchy Chicken Momos", 199, false,
        "Six crumb-coated fried chicken dumplings served with garlic mayo."),
      menuItem("chillimomos", "momos", "Chilli Garlic Veg Momos", 159, true,
        "Six pan-fried dumplings tossed with garlic, spring onions and chilli sauce."),
      menuItem("thukpa", "chinese", "Chicken Thukpa", 209, false,
        "Wheat noodles, shredded chicken and seasonal greens in a warming ginger broth.")
    ]
  },
  {
    id: "kathi", name: "Kathi Lane", cuisines: ["Rolls", "Kebab", "Street Food"],
    rating: 4.1, minutes: 20, cost: 170, image: "rolls",
    menu: [
      menuItem("chickenroll", "rolls", "Kolkata Chicken Kathi Roll", 179, false,
        "Grilled chicken, pickled onions and lime in a flaky laccha paratha."),
      menuItem("paneerroll", "rolls", "Achari Paneer Roll", 159, true,
        "Pickle-spiced paneer, capsicum and mint chutney wrapped in a warm paratha."),
      menuItem("eggroll", "rolls", "Double Egg Roll", 119, false,
        "Two eggs fried onto a paratha with sliced onions and green chillies."),
      menuItem("alooroll", "rolls", "Chatpata Aloo Roll", 109, true,
        "Masala potatoes, crunchy cabbage and tangy tamarind sauce in a soft wrap."),
      menuItem("seekhroll", "rolls", "Mutton Seekh Roll", 239, false,
        "Charcoal-grilled mutton seekh kebab with mint yoghurt and onion rings.")
    ]
  },
  {
    id: "rasoi", name: "Saffron Rasoi", cuisines: ["North Indian", "Punjabi", "Thali"],
    rating: 4.6, minutes: 34, cost: 280, image: "north",
    menu: [
      menuItem("punjabithali", "north", "Punjabi Deluxe Thali", 309, true,
        "Paneer makhani, dal tadka, seasonal sabzi, jeera rice, two rotis and gulab jamun."),
      menuItem("dal", "north", "Dal Makhani with Naan", 249, true,
        "Black lentils simmered overnight with butter, served with two garlic naans."),
      menuItem("kadai", "north", "Kadai Paneer with Paratha", 279, true,
        "Wok-tossed paneer and capsicum in crushed coriander masala with two parathas."),
      menuItem("chole", "north", "Chole Bhature", 179, true,
        "Tangy chickpea curry with two fluffy bhature, onion and mango pickle."),
      menuItem("rajma", "north", "Rajma Chawal Bowl", 169, true,
        "Homestyle kidney bean curry over steamed rice with fresh onion salad."),
      menuItem("kathal", "biryani", "Kathal Biryani", 259, true,
        "Spiced young jackfruit layered with fragrant rice, mint and caramelised onions.")
    ]
  },
  {
    id: "wok", name: "Wok District", cuisines: ["Chinese", "Asian", "Noodles"],
    rating: 4.4, minutes: 31, cost: 250, image: "chinese",
    menu: [
      menuItem("hakka", "chinese", "Veg Hakka Noodles", 189, true,
        "Wok-fried noodles with shredded vegetables, light soy and spring onions."),
      menuItem("schezwan", "chinese", "Schezwan Chicken Noodles", 239, false,
        "Chicken strips and springy noodles tossed in fiery house Schezwan sauce."),
      menuItem("burntgarlic", "chinese", "Burnt Garlic Fried Rice", 209, true,
        "Fragrant rice with toasted garlic, chopped beans, carrots and spring onions."),
      menuItem("chickenchilli", "chinese", "Dry Chilli Chicken", 269, false,
        "Crisp chicken bites glazed with soy, green chillies and crunchy peppers."),
      menuItem("manchurian", "chinese", "Veg Manchurian Bowl", 229, true,
        "Vegetable dumplings in a peppery garlic gravy over wok-fried rice."),
      menuItem("cornmomos", "momos", "Corn and Cheese Momos", 179, true,
        "Six steamed dumplings filled with sweet corn, cheese and cracked pepper.")
    ]
  },
  {
    id: "crumb", name: "Crumb & Cocoa", cuisines: ["Cakes", "Bakery", "Desserts"],
    rating: 4.8, minutes: 26, cost: 220, image: "cake",
    menu: [
      menuItem("truffle", "cake", "Chocolate Truffle Cake", 199, true,
        "A slice of eggless cocoa sponge layered with dark chocolate ganache."),
      menuItem("velvet", "cake", "Red Velvet Slice", 219, true,
        "Soft eggless red velvet cake with tangy cream cheese frosting."),
      menuItem("berrycake", "cake", "Blueberry Cheesecake", 249, true,
        "Eggless baked cheesecake on a buttery biscuit base with blueberry compote."),
      menuItem("caramelcake", "cake", "Salted Caramel Cake", 209, true,
        "Eggless vanilla sponge, caramel cream and a sprinkle of flaky salt."),
      menuItem("blackforest", "cake", "Black Forest Cake", 549, true,
        "Half a kilo of eggless chocolate cake with whipped cream and cherries.")
    ]
  },
  {
    id: "scoop", name: "Scoop Sabha", cuisines: ["Ice Cream", "Kulfi", "Desserts"],
    rating: 4.0, minutes: 16, cost: 150, image: "icecream",
    menu: [
      menuItem("mango", "icecream", "Alphonso Mango Ice Cream", 149, true,
        "Two creamy scoops blended with sweet Alphonso mango pulp."),
      menuItem("pista", "icecream", "Kesar Pista Kulfi", 119, true,
        "Slow-reduced milk flavoured with saffron, green cardamom and chopped pistachios."),
      menuItem("fudge", "icecream", "Hot Fudge Sundae", 199, true,
        "Vanilla ice cream with warm chocolate sauce, walnuts and eggless brownie bites."),
      menuItem("coconut", "icecream", "Tender Coconut Ice Cream", 139, true,
        "Two scoops of coconut ice cream folded with tender coconut pieces."),
      menuItem("chocochip", "icecream", "Double Choco Chip", 159, true,
        "Two scoops of dark chocolate ice cream studded with crunchy chocolate chips.")
    ]
  },
  {
    id: "toast", name: "Toast Adda", cuisines: ["Sandwiches", "Snacks", "Street Food"],
    rating: 3.8, minutes: 19, cost: 140, image: "sandwich",
    menu: [
      menuItem("bombay", "sandwich", "Bombay Masala Toast", 129, true,
        "Potato masala, beetroot and green chutney grilled between buttered bread slices."),
      menuItem("corntoast", "sandwich", "Cheese Corn Sandwich", 139, true,
        "Sweet corn, melted cheese and chilli flakes on crisp brown bread."),
      menuItem("paneertoast", "sandwich", "Paneer Bhurji Sandwich", 169, true,
        "Crumbled paneer cooked with tomatoes and onions in a toasted sandwich."),
      menuItem("chutneytoast", "sandwich", "Cucumber Chutney Sandwich", 99, true,
        "Thin cucumber slices, mint chutney and butter on soft white bread."),
      menuItem("chocolatetoast", "sandwich", "Chocolate Hazelnut Toast", 149, true,
        "Warm chocolate hazelnut spread and sliced banana between golden toast.")
    ]
  },
  {
    id: "fork", name: "Little Fork Café", cuisines: ["Pasta", "Italian", "Continental"],
    rating: 4.4, minutes: 36, cost: 320, image: "pasta",
    menu: [
      menuItem("lasagna", "pasta", "Baked Vegetable Lasagna", 329, true,
        "Pasta sheets layered with roasted vegetables, tomato sauce, béchamel and mozzarella."),
      menuItem("alfredo", "pasta", "Chicken Alfredo Pasta", 349, false,
        "Grilled chicken and fettuccine coated in a silky garlic cream sauce."),
      menuItem("arrabbiata", "pasta", "Penne Arrabbiata", 259, true,
        "Penne in a spicy tomato sauce with garlic, parsley and chilli flakes."),
      menuItem("pinkpasta", "pasta", "Pink Sauce Pasta", 289, true,
        "Fusilli and roasted peppers tossed in a creamy tomato and basil sauce."),
      menuItem("aglio", "pasta", "Spaghetti Aglio e Olio", 249, true,
        "Spaghetti with sliced garlic, olive oil, red chilli flakes and fresh parsley."),
      menuItem("muffin", "cake", "Choco Chip Muffin", 99, false,
        "A golden, buttery vanilla muffin with dark chocolate chips baked inside.")
    ]
  }
];

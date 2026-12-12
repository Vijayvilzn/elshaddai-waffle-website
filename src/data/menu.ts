import signatureImg from "@/assests/waffle-signature.jpg";
import chocolateImg from "@/assests/waffle-chocolate.jpg";
import fruitImg from "@/assests/waffle-fruit.jpg";
import icecreamImg from "@/assests/waffle-icecream.jpg";
import milkshakeImg from "@/assests/milkshake.jpg";
import drinksImg from "@/assests/drinks.jpg";
import addonsImg from "@/assests/addons.jpg";

export type MenuItem = {
  id: string;
  name: string;
  price: string;
  desc: string;
  category: string;
  image: string;
  imageUrl?: string;
};

export const DEFAULT_MENU: MenuItem[] = [
  { id: "classic-waffle", category: "Waffles", name: "Classic Waffle", price: "₹89", desc: "Crispy, fluffy and freshly made.", image: signatureImg },
  { id: "white-chocolate-waffle", category: "Waffles", name: "White Chocolate Waffle", price: "₹89", desc: "Warm waffle finished with creamy white chocolate.", image: chocolateImg },
  { id: "honey-waffle", category: "Waffles", name: "Honey Waffle", price: "₹89", desc: "Golden waffle with a smooth honey drizzle.", image: signatureImg },
  { id: "dark-chocolate-waffle", category: "Waffles", name: "Dark Chocolate Waffle", price: "₹99", desc: "Rich dark chocolate over a warm Belgian waffle.", image: chocolateImg },
  { id: "strawberry-waffle", category: "Waffles", name: "Strawberry Waffle", price: "₹119", desc: "Fresh strawberry flavour with a sweet finish.", image: fruitImg },
  { id: "butterscotch-waffle", category: "Waffles", name: "Butterscotch Waffle", price: "₹119", desc: "Butterscotch drizzle and a buttery crunch.", image: icecreamImg },
  { id: "blueberry-waffle", category: "Waffles", name: "Blueberry Waffle", price: "₹129", desc: "Blueberry topping with a fresh fruity finish.", image: fruitImg },
  { id: "kitkat-waffle", category: "Waffles", name: "KitKat Waffle", price: "₹129", desc: "Crunchy KitKat pieces with chocolate drizzle.", image: chocolateImg },
  { id: "nutella-waffle", category: "Waffles", name: "Nutella Waffle", price: "₹129", desc: "A generous Nutella spread on a fresh waffle.", image: chocolateImg },
  { id: "oreo-waffle", category: "Waffles", name: "Oreo Waffle", price: "₹129", desc: "Oreo crumble, cream and chocolate goodness.", image: chocolateImg },
  { id: "double-chocolate-waffle", category: "Waffles", name: "Double Chocolate Waffle", price: "₹129", desc: "Double the chocolate for a rich dessert treat.", image: chocolateImg },
  { id: "cookies-cream-waffle", category: "Waffles", name: "Cookies and Cream Waffle", price: "₹149", desc: "Creamy cookies and cream on a crisp waffle.", image: icecreamImg },
  { id: "cotton-candy-waffle", category: "Waffles", name: "Cotton Candy Waffle", price: "₹149", desc: "A colourful, fun and sweet waffle creation.", image: signatureImg },
  { id: "triple-chocolate-waffle", category: "Waffles", name: "Triple Chocolate Waffle", price: "₹149", desc: "Three layers of chocolate in every bite.", image: chocolateImg },
  { id: "biscoff-waffle", category: "Waffles", name: "Biscoff Waffle", price: "₹149", desc: "Caramelised biscuit spread and crunchy Biscoff.", image: signatureImg },
  { id: "pistachio-waffle", category: "Waffles", name: "Pistachio Waffle", price: "₹159", desc: "Pistachio topping with a delicate nutty finish.", image: signatureImg },
  { id: "hot-chocolate", category: "Drinks", name: "Hot Chocolate", price: "₹99", desc: "Rich Belgian cocoa with a smooth finish.", image: drinksImg },
  { id: "cold-coffee", category: "Drinks", name: "Cold Coffee", price: "₹109", desc: "Chilled coffee blended fresh to order.", image: drinksImg },
  { id: "chocolate-fudge-shake", category: "Milkshakes", name: "Chocolate Fudge Shake", price: "₹149", desc: "Thick chocolate shake with a fudge finish.", image: milkshakeImg },
  { id: "oreo-storm", category: "Milkshakes", name: "Oreo Storm", price: "₹159", desc: "Crushed Oreos blended into a creamy shake.", image: milkshakeImg },
  { id: "extra-ice-cream", category: "Add-ons", name: "Extra Ice Cream Scoop", price: "₹40", desc: "Add a scoop of your favourite ice cream.", image: addonsImg },
  { id: "chocolate-sauce", category: "Add-ons", name: "Chocolate Sauce", price: "₹20", desc: "Extra drizzle of rich chocolate sauce.", image: addonsImg },
];

export const DEFAULT_CATEGORIES = ["All", "Waffles", "Drinks", "Milkshakes", "Add-ons"];

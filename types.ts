
export interface Fruit {
  id: string;
  name: string;
  category: 'Citrus' | 'Berries' | 'Tropical' | 'Stone Fruit' | 'Melons';
  price: number;
  unit: string;
  image: string;
  description: string;
  nutrition: {
    calories: number;
    vitaminC: string;
    fiber: string;
  };
}

export interface CartItem extends Fruit {
  quantity: number;
}

export interface RecipeRecommendation {
  title: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
}

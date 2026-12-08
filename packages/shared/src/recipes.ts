export interface RecipeStep {
  action: "chop" | "cook" | "plate" | "serve";
  ingredient: string;
}

export interface Recipe {
  id: string;
  name: string;
  steps: RecipeStep[];
  baseScore: number;
}

export const DINER_RECIPES: Recipe[] = [
  {
    id: "salad",
    name: "Simple Salad",
    steps: [
      { action: "chop", ingredient: "lettuce" },
      { action: "plate", ingredient: "lettuce" },
      { action: "serve", ingredient: "lettuce" },
    ],
    baseScore: 20,
  },
  {
    id: "burger",
    name: "Classic Burger",
    steps: [
      { action: "chop", ingredient: "patty" },
      { action: "cook", ingredient: "patty" },
      { action: "plate", ingredient: "patty" },
      { action: "serve", ingredient: "patty" },
    ],
    baseScore: 35,
  },
];

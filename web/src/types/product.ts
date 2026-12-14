export interface ProductBenefit {
  title: string;
  description: string;
}

export interface ProductFaqItem {
  q: string;
  a: string;
}

export interface ProductReviewItem {
  name: string;
  rating: number;
  text: string;
}

export interface ProductData {
  slug: string;
  name: string;
  tagline: string;
  price: number;
  mrp: number;
  currency: string;
  images: string[];
  benefits: ProductBenefit[];
  ingredients: string[];
  howToServe: string[];
  faqs: ProductFaqItem[];
  reviews: {
    average: number;
    count: number;
    items: ProductReviewItem[];
  };
}

export interface OfferConfig {
  active: boolean;
  text: string;
  code: string;
  start_date: string;
  end_date: string;
}

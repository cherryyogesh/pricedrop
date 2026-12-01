import React from 'react';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Layers, ArrowRight } from 'lucide-react';

export const revalidate = 60;

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    include: {
      products: true,
    },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="container-xl px-3 px-sm-4 py-4 d-flex flex-column gap-4">
      <div className="max-w-3xl">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 mb-2">
          Product Categories
        </h1>
        <p className="text-slate-700 text-base sm:text-lg font-semibold mb-0">
          Browse verified electronics, smart devices, computing and home appliances tracked across major retailers.
        </p>
      </div>

      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
        {categories.map((cat) => (
          <div key={cat.id} className="col">
            <Link
              href={`/categories/${cat.slug}`}
              className="bg-white border-2 border-slate-200 rounded-3xl p-5 h-100 d-flex flex-column justify-content-between text-decoration-none group shadow-sm hover:border-blue-400 hover:shadow-xl transition-all"
            >
              <div className="d-flex align-items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 d-flex align-items-center justify-center text-blue-700 flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Layers className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-950 group-hover:text-blue-700 transition-colors mb-1">
                    {cat.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 font-medium lh-base mb-0">{cat.description}</p>
                </div>
              </div>

              <div className="pt-3 border-top border-slate-200 d-flex align-items-center justify-content-between text-xs sm:text-sm font-bold text-slate-600">
                <span>{cat.products.length} monitored products</span>
                <span className="text-blue-700 font-extrabold d-flex align-items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Explore <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

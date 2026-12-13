import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { navCategories } from '../../data/landingData';

const CategoryNav = () => {
  const location = useLocation();

  return (
    <nav className="w-full border-t border-stone-200/60 pt-3 mt-3">
      <div className="flex items-center justify-center gap-x-8 gap-y-2 flex-wrap text-xs uppercase font-sans tracking-[0.15em]">
        {navCategories.map((item) => {
          const isActive = location.pathname === item.href;

          return (
            <Link
              key={item.name}
              to={item.href}
              className={`transition-all py-1 border-b-2 ${
                isActive
                  ? 'border-stone-800 text-tertiary font-semibold'
                  : 'border-transparent text-tertiary/80 hover:text-heading font-medium'
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default CategoryNav;
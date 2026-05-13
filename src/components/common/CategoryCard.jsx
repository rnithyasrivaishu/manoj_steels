import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';

const CategoryCard = ({ category, onDelete }) => {
  return (
    <div className="relative group">
      {onDelete && (
        <button 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete(category.id);
          }}
          className="absolute top-2 right-2 z-30 w-7 h-7 bg-white border border-red-100 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-500 hover:text-white shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
          title="Delete Category"
        >
          <Trash2 size={12} />
        </button>
      )}
      <Link to={`/category/${category.id}`} className="block">
        <div className="flex flex-col gap-4">
          {/* Image Container */}
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-gray-100 shadow-sm transition-all duration-300">
            <img 
              src={category.image} 
              alt={category.name} 
              className="w-full h-full object-cover"
            />
          </div>

          {/* Content Area */}
          <div className="text-center px-2 pb-2">
            <h3 className="text-industrial-gray text-xs md:text-sm font-display font-bold uppercase tracking-wider group-hover:text-industrial-accent transition-colors duration-300">
              {category.name}
            </h3>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default CategoryCard;

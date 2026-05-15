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
          className="absolute top-1 right-1 md:top-2 md:right-2 z-30 w-6 h-6 md:w-7 md:h-7 bg-white/90 backdrop-blur-sm border border-red-100 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-500 hover:text-white shadow-md opacity-100 md:opacity-0 group-hover:opacity-100 transition-all duration-150"
        >
          <Trash2 size={10} className="md:w-3 md:h-3" />
        </button>
      )}
      <Link to={`/category/${category.id}`} className="block">
        <div className="flex flex-col gap-4">
          {/* Image Container */}
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border-2 border-gray-200 shadow-sm transition-all duration-300">
            <img 
              src={category.image} 
              alt={category.name} 
              className="w-full h-full object-cover"
            />
          </div>

          {/* Content Area */}
          <div className="text-center px-2 pb-2">
            <h3 className="text-gray-500 md:group-hover:text-industrial-accent text-xs md:text-sm font-display font-bold uppercase tracking-wider transition-colors duration-150">
              {category.name}
            </h3>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default CategoryCard;

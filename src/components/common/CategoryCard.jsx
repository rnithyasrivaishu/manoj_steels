import { Link } from 'react-router-dom';
import { Trash2, ChevronRight, Edit2 } from 'lucide-react';

const CategoryCard = ({ category, onDelete, onEdit, isAdmin, onStaticClick }) => {
  const CardContent = (
    <div className="flex flex-col gap-4">
      {/* Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border-2 border-gray-200 shadow-sm transition-all duration-300 group-hover:shadow-xl group-hover:border-industrial-accent group-hover:-translate-y-1">
        <img 
          src={category.image} 
          alt={category.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {/* Hover Overlay */}
        {!isAdmin && (
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
            <div className="translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 bg-industrial-accent text-white w-8 h-8 md:w-10 md:h-10 rounded-full shadow-lg flex items-center justify-center">
              <ChevronRight size={18} className="md:w-5 md:h-5" />
            </div>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="text-center px-2 pb-2 transition-transform duration-300 group-hover:translate-y-1">
        <h3 className="text-gray-500 text-xs md:text-sm font-display font-bold uppercase tracking-wider transition-colors duration-150 md:group-hover:text-industrial-accent">
          {category.name}
        </h3>
      </div>
    </div>
  );

  return (
    <div className={`relative group ${isAdmin ? "" : "cursor-pointer"}`}>
      <div className="absolute top-1 right-1 md:top-2 md:right-2 z-30 flex gap-2 transition-all duration-150">
        {onEdit && (
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEdit(category);
            }}
            className="w-6 h-6 md:w-7 md:h-7 bg-white/90 backdrop-blur-sm border border-blue-100 text-blue-500 rounded-lg flex items-center justify-center hover:bg-blue-500 hover:text-white shadow-md transition-all duration-150"
          >
            <Edit2 size={10} className="md:w-3 md:h-3" />
          </button>
        )}
        {onDelete && (
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete(category.id);
            }}
            className="w-6 h-6 md:w-7 md:h-7 bg-white/90 backdrop-blur-sm border border-red-100 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-500 hover:text-white shadow-md transition-all duration-150"
          >
            <Trash2 size={10} className="md:w-3 md:h-3" />
          </button>
        )}
      </div>
      {onStaticClick ? (
        <div className="block cursor-pointer" onClick={(e) => {
          e.preventDefault();
          onStaticClick();
        }}>
          {CardContent}
        </div>
      ) : isAdmin ? (
        <div className="block cursor-default">
          {CardContent}
        </div>
      ) : (
        <Link to={`/category/${category.id}`} className="block">
          {CardContent}
        </Link>
      )}
    </div>
  );
};

export default CategoryCard;


import { PRIORITY_FILTERS } from '../data/constants';

export default function PriorityFilter({ value, onChange }) {
  return (
    <section className="filter-panel" aria-label="우선순위 필터">
      <div>
        <p className="filter-label">우선순위 필터</p>
        <strong>{value === '전체' ? '전체 보기' : `${value}만 보기`}</strong>
      </div>
      <div className="priority-filter-group">
        {PRIORITY_FILTERS.map((priority) => (
          <button
            className={`filter-button ${value === priority ? 'active' : ''}`}
            key={priority}
            type="button"
            onClick={() => onChange(priority)}
          >
            {priority === '전체' ? '전체 보기' : priority}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function SummaryCards({ memberCount, todoCount, completedCount }) {
  const items = [
    { label: '참여자', value: memberCount },
    { label: '프로젝트 업무', value: todoCount },
    { label: '완료 업무', value: completedCount },
  ];

  return (
    <section className="summary-grid" aria-label="프로젝트 요약">
      {items.map((item) => (
        <div className="summary-item" key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </section>
  );
}

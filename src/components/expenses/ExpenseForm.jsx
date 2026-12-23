
function ExpenseForm({ title, onSubmit, children }) {
  return (
    <section className="mb-8 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 border-b border-gray-100 pb-4">
        <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
          {title}
        </h2>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        {children}
      </form>
    </section>
  );
}

export default ExpenseForm;

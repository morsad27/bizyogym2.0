
function CustomerBrand({ className = "" }) {
  return (
    <img
      src="/images/bizyo-logo.webp"
      alt="Bizyo Fitness Gym"
      className={`customer-brand-logo ${className}`}
    />
  );
}

export default CustomerBrand;

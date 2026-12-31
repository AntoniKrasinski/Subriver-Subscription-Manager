const FieldError = ({ message }: { message?: string }) => {
  if (!message) return null;

  return (
    <span role="alert" className="text-sm text-danger">
      {message}
    </span>
  );
};

export default FieldError;

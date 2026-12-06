/* Entrar (entrar.html) — validação e sessão de demonstração. */
KC.page(function () {
  const form = document.getElementById('form-entrar');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const submit = form.querySelector('button[type="submit"]');
  const redirect = KC.param('redirect');

  // Mantém o destino (?redirect=) se a pessoa preferir criar conta
  if (redirect) {
    document.getElementById('link-registar').href = `registar.html?redirect=${encodeURIComponent(redirect)}`;
  }

  function validate() {
    const errors = {
      email: /^\S+@\S+\.\S+$/.test(email.value.trim()) ? '' : 'Introduz um email válido.',
      password: password.value.length >= 6 ? '' : 'A palavra-passe tem pelo menos 6 caracteres.',
    };
    KC.setFieldError(email, errors.email);
    KC.setFieldError(password, errors.password);

    if (errors.email) email.focus();
    else if (errors.password) password.focus();

    return !errors.email && !errors.password;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;

    KC.setLoading(submit, true);
    setTimeout(() => {
      KC.auth.login(email.value.trim());
      window.location.href = KC.safeRedirect(redirect);
    }, 400);
  });
});

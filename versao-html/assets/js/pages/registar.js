/* Criar conta (registar.html) — voluntário ou organização (?tipo=organizacao). */
KC.page(function () {
  const form = document.getElementById('form-registar');
  const roleInputs = form.querySelectorAll('input[name="role"]');
  const name = document.getElementById('nome');
  const nameLabel = document.getElementById('nome-label');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const terms = document.getElementById('termos');
  const termsError = document.getElementById('termos-erro');
  const submit = form.querySelector('button[type="submit"]');
  const redirect = KC.param('redirect');

  if (redirect) {
    document.getElementById('link-entrar').href = `entrar.html?redirect=${encodeURIComponent(redirect)}`;
  }

  function currentRole() {
    const checked = form.querySelector('input[name="role"]:checked');
    return checked ? checked.value : 'voluntario';
  }

  // Ajusta o formulário ao tipo de conta escolhido
  function applyRole() {
    const role = currentRole();
    roleInputs.forEach((input) => {
      input.closest('.roles__option').classList.toggle('roles__option--active', input.checked);
    });
    const isOrg = role === 'organizacao';
    nameLabel.textContent = isOrg ? 'Nome da organização' : 'Nome completo';
    name.setAttribute('autocomplete', isOrg ? 'organization' : 'name');
  }

  if (KC.param('tipo') === 'organizacao') {
    form.querySelector('input[value="organizacao"]').checked = true;
  }
  roleInputs.forEach((input) => input.addEventListener('change', applyRole));
  applyRole();

  function validate() {
    const errors = {
      name: name.value.trim().length >= 2 ? '' : 'Indica o nome.',
      email: /^\S+@\S+\.\S+$/.test(email.value.trim()) ? '' : 'Introduz um email válido.',
      password: password.value.length >= 6 ? '' : 'Usa pelo menos 6 caracteres.',
      terms: terms.checked ? '' : 'Tens de aceitar os termos para continuar.',
    };

    KC.setFieldError(name, errors.name);
    KC.setFieldError(email, errors.email);
    KC.setFieldError(password, errors.password);

    termsError.textContent = errors.terms;
    termsError.hidden = !errors.terms;
    if (errors.terms) terms.setAttribute('aria-invalid', 'true');
    else terms.removeAttribute('aria-invalid');

    const firstInvalid = [
      [errors.name, name],
      [errors.email, email],
      [errors.password, password],
      [errors.terms, terms],
    ].find(([message]) => message);
    if (firstInvalid) firstInvalid[1].focus();

    return !firstInvalid;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;

    KC.setLoading(submit, true);
    setTimeout(() => {
      KC.auth.register({ name: name.value.trim(), email: email.value.trim(), role: currentRole() });
      window.location.href = KC.safeRedirect(redirect);
    }, 400);
  });
});

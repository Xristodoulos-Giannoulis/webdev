(function () {
  const pw = document.getElementById('password');
  const pwConfirm = document.getElementById('confirm-password');
  const form = document.getElementById('registerForm');
  const toggleBtn = document.getElementById('togglePassword');
  const strengthBtn = document.getElementById('checkStrength');
  const strengthMsg = document.getElementById('passwordStrengthMsg');

  let matchMsg = document.getElementById('passwordMatchMsg');
  if (!matchMsg) {
    matchMsg = document.createElement('div');
    matchMsg.id = 'passwordMatchMsg';
    matchMsg.setAttribute('aria-live', 'polite');
    if (pwConfirm && pwConfirm.parentNode) {
      pwConfirm.parentNode.insertBefore(matchMsg, pwConfirm.nextSibling);
    } else {
      document.body.appendChild(matchMsg);
    }
  }

  function validateMatch() {
    const v1 = pw.value;
    const v2 = pwConfirm.value;
    if (!v1 && !v2) {
      pwConfirm.setCustomValidity('');
      matchMsg.textContent = '';
      matchMsg.classList.remove('ok');
      return;
    }
    if (v1 === v2) {
      pwConfirm.setCustomValidity('');
      matchMsg.textContent = 'Passwords match.';
      matchMsg.classList.add('ok');
      matchMsg.style.color = 'limegreen';
    } else {
      pwConfirm.setCustomValidity('Passwords do not match.');
      matchMsg.textContent = 'Passwords do not match';
      matchMsg.classList.remove('ok');
      matchMsg.style.color = 'red';
    }
  }

function checkStrength(pwd) {
    const lowerPwd = pwd.toLowerCase();
    const forbidden = ['band','music','mpanta','mousiki'];
    for (let f of forbidden) {
        if (lowerPwd.includes(f)) {
            return { strength: 'weak', reason: `Contains forbidden sequence "${f}"` };
        }
    }

    let digits = pwd.replace(/[^0-9]/g,'').length;
    if (digits / pwd.length >= 0.4) {
        return { strength: 'weak', reason: `Too many digits (${digits}/${pwd.length})` };
    }

    const counts = {};
    for (let c of pwd) counts[c] = (counts[c] || 0) + 1;
    const repeatedChar = Object.entries(counts).find(([char, count]) => count / pwd.length >= 0.5);
    if (repeatedChar) {
        console.log('password generated!');
        return { strength: 'weak', reason: `A character repeats too often (${repeatedChar[1]}/${pwd.length})` };
    }

    const hasLower = /[a-z]/.test(pwd);
    const hasUpper = /[A-Z]/.test(pwd);
    const hasDigit = /[0-9]/.test(pwd);
    const hasSymbol = /[!@#$%^&*()_+]/.test(pwd);
    if (hasLower && hasUpper && hasDigit && hasSymbol) {
        return { strength: 'strong', reason: '' };
    }

    return { strength: 'medium', reason: '' };
}


  function displayStrength(forceShow = false) {
    const isActive = strengthBtn.classList.contains('active');
    if (!forceShow && !isActive) {
        strengthMsg.textContent = '';
        return;
    }

    const pwd = pw.value;
    const { strength, reason } = checkStrength(pwd);
    let msg = strength.toUpperCase();
    if (strength === 'weak' && reason) {
        msg += ` – ${reason}`;
    }

    strengthMsg.textContent = msg;
    strengthMsg.style.color = strength==='strong' ? 'limegreen' :
                              strength==='medium' ? 'gold' : 'red';
    pw.dataset.strength = strength;
  }


  pw.addEventListener('input', () => {
    displayStrength(false);
    validateMatch();
  });

  pw.addEventListener('blur', () => {
    displayStrength(true); // show strength on blur regardless of button
  });

  pwConfirm.addEventListener('input', validateMatch);

  toggleBtn.addEventListener('click', function () {
    const isHidden = pw.type === 'password';
    pw.type = isHidden ? 'text' : 'password';
    pwConfirm.type = isHidden ? 'text' : 'password';
    toggleBtn.classList.toggle('active', isHidden);
  });

  strengthBtn.addEventListener('click', function() {
    strengthBtn.classList.toggle('active');
    displayStrength(strengthBtn.classList.contains('active'));
  });

  form.addEventListener('submit', function(e){
    displayStrength(true);
    validateMatch();
    if (pw.dataset.strength==='weak') {
      e.preventDefault();
      pw.focus();
    }
  });
})();

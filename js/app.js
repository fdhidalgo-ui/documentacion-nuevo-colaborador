/* MÓDULO 03 - LÓGICA PRINCIPAL */

window.addEventListener('load', () => {

    const cc = document.getElementById('confetti-canvas');

    const conf = window.confetti
        ? confetti.create(cc, {
            resize: true,
            useWorker: true
        })
        : null;

    const duration = 3000;
    const end = Date.now() + duration;

    const colors = [
        '#d32f2f',
        '#ffffff',
        '#ffeb3b'
    ];

    const it = conf
        ? setInterval(() => {

            if (Date.now() > end) {
                return clearInterval(it);
            }

            conf({
                particleCount: 50,
                startVelocity: 30,
                spread: 360,
                origin: {
                    x: Math.random(),
                    y: Math.random() - .2
                },
                colors
            });

        }, 250)
        : null;


    /* PANTALLA DE BIENVENIDA */

    setTimeout(() => {

        const intro = document.getElementById('intro-overlay');

        intro.style.opacity = 0;

        setTimeout(() => {

            intro.style.display = 'none';
            cc.style.display = 'none';

            const m = document.getElementById('mainContainer');

            m.style.display = 'block';

            document.body.classList.add('form-mode');

            setTimeout(() => {
                m.style.opacity = 1;
            }, 50);

        }, 1000);

    }, duration);


    /* UBICACIONES */

    LOCATIONS.render('nacimientoLocation', 'nac');
    LOCATIONS.render('residenciaLocation', 'res');


    /* FAMILIA Y EXPERIENCIA */

    UI.familia();
    UI.experiencia();


    /* FECHAS */

    if (window.flatpickr) {

        flatpickr('#fechaNacimiento', {
            locale: 'es',
            dateFormat: 'Y-m-d',
            altInput: true,
            altFormat: 'j F, Y'
        });

    }

    document.getElementById('fechaSolicitud').valueAsDate = new Date();


    /* VIVIENDA */

    const casa = document.getElementById('casaPropia');
    const tipoCasa = document.getElementById('tipoCasa');

    function casaUI() {

        tipoCasa.innerHTML = (
            casa.value === 'Si'
                ? ['Propia Libre', 'Propia Hipoteca']
                : ['Padres', 'Alquilada', 'Prestada']
        ).map(x => `<option>${x}</option>`).join('');

    }

    casa.onchange = casaUI;
    casaUI();


    /* IDENTIFICACIÓN */

    const tipo = document.getElementById('tipoId');
    const num = document.getElementById('inputNumId');
    const seg = document.getElementById('divSeguroSocial');

    function idUI() {

        document.getElementById('lblNumId').textContent =
            tipo.value === 'Cedula'
                ? 'Número de Cédula'
                : tipo.value === 'Dimex'
                    ? 'Residencia/Dimex'
                    : 'Pasaporte';

        num.maxLength = tipo.value === 'Cedula' ? 9 : 20;

        seg.classList.toggle(
            'hidden',
            tipo.value === 'Cedula'
        );

    }

    tipo.onchange = idUI;
    idUI();

    num.oninput = () => {

        if (tipo.value === 'Cedula') {

            num.value = num.value
                .replace(/\D/g, '')
                .slice(0, 9);

        }

    };


    /* VALIDACIÓN DE CORREO */

    const email = document.getElementById('email');
    const confirm = document.getElementById('confirmEmail');

    [email, confirm].forEach(x => {

        x.oninput = () => {

            document.getElementById('errorEmail').style.display =
                (confirm.value && email.value !== confirm.value)
                    ? 'block'
                    : 'none';

        };

    });


    /* DEPORTES */

    const sport = document.getElementById('practicaDeporte');
    const sportbox = document.getElementById('divCualDeporte');
    const sportother = document.getElementById('divEspecificarDeporte');
    const sports = document.getElementById('listaDeportes');

    function sportUI() {

        sportbox.classList.toggle(
            'hidden',
            sport.value !== 'Si'
        );

        sportother.classList.toggle(
            'hidden',
            sports.value !== 'Otro' || sport.value !== 'Si'
        );

    }

    sport.onchange = sportUI;
    sports.onchange = sportUI;

    sportUI();


    /* FORMACIÓN ACADÉMICA */

    const study = document.getElementById('estudiaActualmente');
    const spec = document.getElementById('divEspecializacion');

    study.onchange = () => {

        spec.classList.toggle(
            'hidden',
            study.value !== 'Si'
        );

    };

    study.onchange();


    /* COLEGIO PROFESIONAL */

    const college = document.getElementById('colegioProf');

    college.onchange = () => {

        document.getElementById('divNumAfiliacion')
            .classList.toggle(
                'hidden',
                college.value !== 'Si'
            );

        document.getElementById('divVencAfiliacion')
            .classList.toggle(
                'hidden',
                college.value !== 'Si'
            );

    };

    college.onchange();


    /* IDIOMAS */

    const lang = document.getElementById('idioma');

    lang.onchange = () => {

        document.getElementById('divCualIdioma')
            .classList.toggle(
                'hidden',
                lang.value !== 'Otro'
            );

        document.getElementById('divNivelIngles')
            .classList.toggle(
                'hidden',
                lang.value === 'No Aplica'
            );

    };

    lang.onchange();


    /* AGREGAR FAMILIARES */

    document.getElementById('btnAddFamilia').onclick = () => {
        UI.familia();
    };


    /* AGREGAR EXPERIENCIA */

    document.getElementById('btnAddExperiencia').onclick = () => {
        UI.experiencia();
    };


    /* FIRMA DIGITAL */

    const canvas = document.getElementById('canvasFirma');
    const ctx = canvas.getContext('2d');

    let drawing = false;
    let signed = false;

    function p(e) {

        const r = canvas.getBoundingClientRect();
        const q = e.touches ? e.touches[0] : e;

        return {
            x: (q.clientX - r.left) * canvas.width / r.width,
            y: (q.clientY - r.top) * canvas.height / r.height
        };

    }

    function begin(e) {

        drawing = true;
        signed = true;

        const a = p(e);

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);

        e.preventDefault();

    }

    function move(e) {

        if (!drawing) return;

        const a = p(e);

        ctx.lineTo(a.x, a.y);
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();

        e.preventDefault();

    }

    ['mousedown', 'touchstart'].forEach(k => {

        canvas.addEventListener(
            k,
            begin,
            { passive: false }
        );

    });

    ['mousemove', 'touchmove'].forEach(k => {

        canvas.addEventListener(
            k,
            move,
            { passive: false }
        );

    });

    ['mouseup', 'mouseleave', 'touchend'].forEach(k => {

        canvas.addEventListener(k, () => {
            drawing = false;
        });

    });

    document.getElementById('btnLimpiarFirma').onclick = () => {

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        signed = false;

    };


    /* CORRECCIÓN: LOGO TALENTUM ELIMINADO */

    const talentumLogo = document.getElementById('talentumLogo');

    if (talentumLogo) {

        talentumLogo.addEventListener('error', e => {

            e.currentTarget.style.visibility = 'hidden';

        });

    }


    /* ENVÍO DEL FORMULARIO */

    const form = document.getElementById('formularioColaborador');

    form.addEventListener('submit', async e => {

        e.preventDefault();

        document.getElementById('formError')
            .classList.add('hidden');

        try {

            if (!VALIDATION.form(form)) {

                throw new Error(
                    'Revisa los campos obligatorios y las validaciones marcadas.'
                );

            }

            VALIDATION.files();

            if (!signed) {

                throw new Error(
                    'Debes firmar el formulario.'
                );

            }

            const btn = form.querySelector('.btn-enviar');

            btn.disabled = true;
            btn.textContent = 'ENVIANDO...';

            await API.send(
                await API.payload(
                    form,
                    canvas.toDataURL('image/png')
                )
            );

            UI.toast();

            btn.textContent = 'FORMULARIO ENVIADO';

        } catch (err) {

            UI.error(
                err.name === 'AbortError'
                    ? 'El envío tardó demasiado. Intenta nuevamente.'
                    : err.message
            );

            const btn = form.querySelector('.btn-enviar');

            btn.disabled = false;
            btn.textContent = 'ENVIAR FORMULARIO';

        }

    });

});

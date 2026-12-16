/* MÓDULO 06 - POWER AUTOMATE / SHAREPOINT */

window.API = {

    readFile(file, field) {

        return new Promise((ok, no) => {

            if (!file) {
                no(new Error("Debe adjuntar el documento solicitado."));
                return;
            }

            const r = new FileReader();

            r.onload = () => ok({
                field: field,
                name: file.name,
                type: file.type,
                size: file.size,
                contentBase64: String(r.result).split(',')[1]
            });

            r.onerror = no;

            r.readAsDataURL(file);

        });

    },

    async payload(form, signature) {

        const fd = new FormData(form);
        const v = {};

        for (const [k, val] of fd.entries()) {
            if (!(val instanceof File)) {
                v[k] = String(val).trim();
            }
        }

        const full = [
            v.Nombre,
            v.Apellido1,
            v.Apellido2
        ].filter(Boolean).join(' ');

        const now = new Date().toISOString();

        const n = LOCATIONS.get('nac');
        const res = LOCATIONS.get('res');

        const front = document.getElementById('docFrontal').files[0];
        const back = document.getElementById('docTrasero').files[0];

        let deporte = v.Deporte || '';

        if (deporte === 'Otro') {
            deporte = document
                .getElementById('especificarDeporte')
                .value.trim();
        }

        let idioma = v.Idioma || '';

        if (idioma === 'Otro') {
            idioma = document
                .getElementById('cualIdioma')
                .value.trim();
        }

        return {

            metadata: {
                source: 'GitHubPages',
                version: APP_CONFIG.VERSION,
                submittedAt: now
            },

            datosPersonales: {

                Title: full,
                MarcaTemporal: now,

                Apellido1: v.Apellido1 || '',
                Apellido2: v.Apellido2 || '',
                Nombre: v.Nombre || '',

                Genero: v.Genero || '',
                EstadoCivil: v.EstadoCivil || '',
                GrupoSanguineo: v.GrupoSanguineo || '',

                TipoIdentificacion: v.TipoIdentificacion || '',
                Cedula: v.Cedula || '',

                NumeroDeSeguroSocial:
                    v.NumeroDeSeguroSocial || '',

                TelefonoCasa: v.TelefonoCasa || '',
                TelefonoCelular: v.TelefonoCelular || '',
                Email: v.Email || '',

                FechaNacimiento: v.FechaNacimiento || '',

                LugarDeNacimiento: [
                    n.Distrito,
                    n.Canton,
                    n.Provincia,
                    n.Pais
                ].filter(Boolean).join(', '),

                Pais: n.Pais || '',
                Provincia: n.Provincia || '',
                Canton: n.Canton || '',
                Distrito: n.Distrito || '',

                LugarResidenciaActual: [
                    res.Distrito,
                    res.Canton,
                    res.Provincia,
                    res.Pais
                ].filter(Boolean).join(', '),

                Pais2: res.Pais || '',
                Provincia3: res.Provincia || '',
                Canton4: res.Canton || '',
                Distrito5: res.Distrito || '',

                EspecifiqueDireccion:
                    v.EspecifiqueDireccion || '',

                PoseeCasaPropia: v.PoseeCasaPropia || '',
                TipoDeCasa: v.TipoDeCasa || '',

                PuestoAlQueIngresa:
                    v.PuestoAlQueIngresa || '',

                Firma: signature,
                FechaRegistro: now

            },

            familiares: UI.rows('#tablaFamilia').map(x => ({

                ...x,

                Title: full,
                Cedula: v.Cedula || '',
                MarcaTemporal: now,
                NombreCandidato: full

            })),

            experiencias: UI.rows('#tablaExperiencia').map(x => ({

                ...x,

                Title: full,
                Cedula: v.Cedula || '',
                MarcaTemporal: now,
                NombreCandidato: full

            })),

            formacion: {

                Title: full,
                Cedula: v.Cedula || '',
                MarcaTemporal: now,
                NombreCandidato: full,

                UltimoNivelAcademico:
                    v.UltimoNivelAcademico || '',

                TituloObtenido:
                    v.TituloObtenido || '',

                NombreInstitucion:
                    v.NombreInstitucion || '',

                EstudiaActualmente:
                    v.EstudiaActualmente || '',

                Especializacion:
                    v.Especializacion || '',

                InscritoColegioProfesionales:
                    v.InscritoColegioProfesionales || '',

                NumeroAfiliacion:
                    v.NumeroAfiliacion || '',

                VencimientoAfiliacion:
                    v.VencimientoAfiliacion || '',

                Idioma: idioma,
                NivelIdioma: v.NivelIdioma || ''

            },

            infoGeneral: {

                Title: full,
                Cedula: v.Cedula || '',
                MarcaTemporal: now,
                NombreCandidato: full,

                EstaturaCandidato: [
                    v.estaturaM || '0',
                    v.estaturaCm || '0'
                ].join('.'),

                PesoCandidato: v.PesoCandidato || '',

                TallaCamisa: v.TallaCamisa || '',
                TallaPantalon: v.TallaPantalon || '',
                TallaZapatos: v.TallaZapatos || '',

                PracticaDeporte: v.PracticaDeporte || '',
                Deporte: deporte,
                Pasatiempos: v.Pasatiempos || '',
                OtrasActividades: v.OtrasActividades || ''

            },

            files: [

                await this.readFile(
                    front,
                    'CedulaFrontal'
                ),

                await this.readFile(
                    back,
                    'CedulaTrasero'
                )

            ]

        };

    },

    async send(data) {

        const url = String(
            APP_CONFIG.API_URL || ''
        ).trim();

        if (!url.startsWith('https://')) {

            throw new Error(
                'Falta configurar la URL en js/config.js.'
            );

        }

        const controller = new AbortController();

        const timer = setTimeout(
            () => controller.abort(),
            APP_CONFIG.REQUEST_TIMEOUT_MS
        );

        try {

            const response = await fetch(url, {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(data),

                signal: controller.signal

            });

            const text = await response.text();

            let result;

            try {

                result = JSON.parse(text);

            } catch {

                throw new Error(
                    'Power Automate no devolvió una respuesta JSON válida. Consulte con Gestión Humana antes de reenviar.'
                );

            }

            if (!response.ok || !result || result.success !== true) {

                throw new Error(
                    result?.message ||
                    'Error al registrar el formulario. Código HTTP: ' +
                    response.status
                );

            }

            return result;

        } finally {

            clearTimeout(timer);

        }

    }

};

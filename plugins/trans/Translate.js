export default class Translate {
    constructor($r, $storage) {
        this.$r = $r
        this.$storage = $storage
        this._failed_messages = {};
        this._messages = {};
        this._local = 'en';
        this._package = $r.package;
        this._store = []
    }

    get messages() {
        return this._messages;
    }

    get failed_messages() {
        return Object.keys(this._failed_messages);
    }

    get failed_message_params() {
        return { ...this._failed_messages };
    }

    recordFailed(key, variables = []) {
        if (typeof key !== 'string') {
            return
        }
        const count = Array.isArray(variables) ? variables.length : 0
        this._failed_messages[key] = Math.max(this._failed_messages[key] || 0, count)
    }

    get local() {
        return this._local;
    }

    set local(value) {
        this._local = value;
    }

    set package(value) {
        this._package = value;
    }

    setMessages(obj, local) {
        this._messages[local || this._local] = Object.assign({}, this._messages[local || this._local], obj);
    }

    add(key, value) {
        if (!this._messages[this._local]) {
            this._messages[this._local] = {}
        }
        this._messages[this._local][key] = value;
    }

    replaceAll(string, search, replace) {
        return string.split(search).join(replace);
    }

    get(key, package_name = null, lang = null) {
        if (key === undefined || key === null) {
            return ''
        }
        let variable = []
        if (Array.isArray(key)) {
            const [messageKey, values = []] = key
            key = messageKey
            if (!Array.isArray(values)) {
                console.error('translation parameters must be an array. key:' + key)
                this.recordFailed(key)
                return key
            }
            variable = values
        }

        if (package_name && typeof package_name !== 'string') {
            console.error(
                'package name must be string. key:' + key + ' package_name:' + package_name
            )
            this.recordFailed(key, variable)
            return key
        }
        if (typeof key !== 'string') {
            this.recordFailed(key, variable)
            return key
        }
        key = key.toLowerCase()

        const local = lang !== null ? lang : this._local
        if (!local) {
            this.recordFailed(key, variable)
            return key;
        }
        if (!this._messages[local]) {
            this.recordFailed(key, variable)
            return key;
        }
        if (this._messages[local][key]) {
            let val = this._messages[local][key];
            const lng = variable.length
            for (let i = 0; i < lng; i++) {
                val = this.replaceAll(val, '{' + i + '}', variable[i]);
            }

            if (val === null || val === '') {
                this.recordFailed(key, variable)
                return key;
            }
            return val;
        } else {
            this.recordFailed(key, variable)
            return key
        }
    }
}

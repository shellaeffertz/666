
class Profile {

    async createProfile(profile_name, proxy) {

        const profileData = proxy ? {
            name: profile_name,
            proxy_config: {
                proxy_mode: 2,
                proxy_type: proxy.type,
                proxy_ip: proxy.host,
                proxy_port: +proxy.port,
                proxy_user: proxy.user,
                proxy_password: proxy.password
            }
        } : 
        {
            name: profile_name
        };
        
        const response = await fetch('http://127.0.0.1:53200/api/v2/profile-create', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(profileData)
        });

        const data = await response.json();

        if(!response.ok) {
            return null;
        }

        return data;
    }

    async openProfile(id) {

        const profileId = {
            profile_id: id
        }

        const response = await fetch('http://127.0.0.1:53200/api/v2/profile-open', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(profileId)
        });

        const data = await response.json();

        if(!response.ok) {
            return null;
        }

        return data;
    }
}

export { Profile };
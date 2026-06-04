#!/usr/bin/env python3
import json
import sys
import time
import urllib.request
import urllib.error

# Discord API Configuration
API_BASE = "https://discord.com/api/v10"

def get_headers(token):
    return {
        "Authorization": f"Bot {token}",
        "Content-Type": "application/json",
        "User-Agent": "DiscordBot (https://github.com/nxtwave, v1.0.0)"
    }

def make_request(url, token, method="GET", data=None):
    headers = get_headers(token)
    req_data = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        print(f"[-] HTTP Error {e.code}: {e.read().decode('utf-8')}")
        return None
    except Exception as e:
        print(f"[-] Request failed: {e}")
        return None

def create_role(guild_id, token, role_data):
    url = f"{API_BASE}/guilds/{guild_id}/roles"
    # Convert permissions names to bitwise integer if needed, but for simplicity
    # we will send basic roles.
    # In Discord API v10, permissions is a string bitwise representation.
    # We will map standard permissions to Discord bitwise flags.
    permissions_map = {
        "ADMINISTRATOR": 1 << 3,
        "MANAGE_ROLES": 1 << 28,
        "MANAGE_CHANNELS": 1 << 4,
        "MANAGE_MESSAGES": 1 << 13,
        "SEND_MESSAGES": 1 << 11,
        "VIEW_CHANNEL": 1 << 10,
        "EMBED_LINKS": 1 << 14,
        "ATTACH_FILES": 1 << 15,
        "USE_EXTERNAL_EMOJIS": 1 << 18,
        "MUTE_MEMBERS": 1 << 22,
        "KICK_MEMBERS": 1 << 1,
        "BAN_MEMBERS": 1 << 2,
        "VIEW_AUDIT_LOG": 1 << 7,
        "ADD_REACTIONS": 1 << 6
    }
    
    perms_value = 0
    for perm in role_data.get("permissions", []):
        perms_value |= permissions_map.get(perm, 0)
        
    payload = {
        "name": role_data["name"],
        "color": int(role_data["color"].lstrip("#"), 16) if role_data["color"] != "Default" else 0,
        "hoist": role_data.get("hoist", False),
        "mentionable": role_data.get("mentionable", False),
        "permissions": str(perms_value)
    }
    
    print(f"[*] Creating role: {role_data['name']}...")
    result = make_request(url, token, "POST", payload)
    if result:
        print(f"[+] Role '{role_data['name']}' created successfully.")
    return result

def create_channel(guild_id, token, name, channel_type, parent_id=None, topic=None, permission_overwrites=None):
    url = f"{API_BASE}/guilds/{guild_id}/channels"
    
    # 0 = Guild Text, 4 = Guild Category
    type_code = 4 if channel_type == "category" else 0
    
    payload = {
        "name": name,
        "type": type_code
    }
    
    if parent_id:
        payload["parent_id"] = parent_id
    if topic:
        payload["topic"] = topic
    if permission_overwrites:
        payload["permission_overwrites"] = permission_overwrites
        
    result = make_request(url, token, "POST", payload)
    if result:
        print(f"[+] Channel '{name}' created successfully.")
    return result

def main():
    # Force line buffering so print statements flush immediately for live logging
    sys.stdout.reconfigure(line_buffering=True)
    if len(sys.argv) < 3:
        print("Usage: python3 build_server.py <BOT_TOKEN> <GUILD_ID>")
        sys.exit(1)
        
    bot_token = sys.argv[1]
    guild_id = sys.argv[2]
    
    # Load configuration
    try:
        with open("server_layout.json", "r") as f:
            config = json.load(f)
    except FileNotFoundError:
        print("[-] Error: server_layout.json not found in current directory.")
        sys.exit(1)

    print("[*] Contacting Discord API to verify Bot access...")
    guild_info = make_request(f"{API_BASE}/guilds/{guild_id}", bot_token)
    if not guild_info:
        print("[-] Error: Unable to access guild. Make sure the bot is invited and token is correct.")
        sys.exit(1)
        
    print(f"[+] Connected to Guild: {guild_info['name']}")
    
    # 1. Create Roles
    roles_created = {}
    
    # Get existing roles to check for @everyone
    existing_roles = make_request(f"{API_BASE}/guilds/{guild_id}/roles", bot_token) or []
    everyone_role_id = None
    for r in existing_roles:
        if r["name"] == "@everyone":
            everyone_role_id = r["id"]
            roles_created["@everyone"] = r["id"]
            
    for role_data in config["roles"]:
        role_res = create_role(guild_id, bot_token, role_data)
        if role_res:
            roles_created[role_data["name"]] = role_res["id"]
        time.sleep(0.5) # Rate limit padding
        
    # Helper to map permission overrides
    # Discord permission override types: 0 = role, 1 = member
    permissions_map = {
        "VIEW_CHANNEL": 1 << 10,
        "SEND_MESSAGES": 1 << 11,
        "ADD_REACTIONS": 1 << 6,
        "EMBED_LINKS": 1 << 14,
        "ATTACH_FILES": 1 << 15,
        "USE_EXTERNAL_EMOJIS": 1 << 18
    }
    
    def build_overwrites(spec_overwrites):
        overwrites = []
        if not spec_overwrites:
            return overwrites
            
        for role_name, rules in spec_overwrites.items():
            role_id = roles_created.get(role_name)
            if not role_id:
                continue
                
            allow_bits = 0
            deny_bits = 0
            
            for perm, allowed in rules.items():
                bit = permissions_map.get(perm, 0)
                if allowed:
                    allow_bits |= bit
                else:
                    deny_bits |= bit
                    
            overwrites.append({
                "id": role_id,
                "type": 0, # Role type
                "allow": str(allow_bits),
                "deny": str(deny_bits)
            })
        return overwrites

    # 2. Create Categories and Channels
    for cat in config["categories"]:
        cat_overwrites = build_overwrites(cat.get("permissions"))
        cat_res = create_channel(guild_id, bot_token, cat["name"], "category", permission_overwrites=cat_overwrites)
        
        if cat_res:
            cat_id = cat_res["id"]
            for chan in cat["channels"]:
                chan_overwrites = build_overwrites(chan.get("permissions"))
                create_channel(
                    guild_id, 
                    bot_token, 
                    chan["name"], 
                    chan["type"], 
                    parent_id=cat_id, 
                    topic=chan.get("topic"), 
                    permission_overwrites=chan_overwrites if chan_overwrites else None
                )
                time.sleep(0.5)
        time.sleep(1.0)
        
    print("[+] Discord Server Setup Completed successfully!")

if __name__ == "__main__":
    main()

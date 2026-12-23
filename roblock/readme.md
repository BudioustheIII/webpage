# Roblox UGC Blocker

Roblocker is a collection of Roblox UGC avatar item IDs that are banned by this list, each with the reason why. Use it to keep those items out of your own Roblox game.

This is a community blocklist. It isn't made or endorsed by Roblox, and an item being listed here doesn't mean Roblox has removed it.

## The list

Every script reads the same list over HTTP, so games pick up new items without being updated:

**<https://itsbud.is-a.dev/api/v1/data.json>**

```json
{
  "version": 1.01,
  "Note": "Basic Start for now",
  "items": {
    "ITEM_ID": "Reason"
  }
}
```

| Field | Meaning |
| --- | --- |
| `version` | Version of the list |
| `Note` | A short note about this version |
| `items` | Each blocked item ID, with the reason it is blocked |

### Adding an item

Edit [`public/api/v1/data.json`](../public/api/v1/data.json) and add a line to `items`. Keep the reason short, because players see it when they are kicked.

The item ID is the number in the item's Roblox link: `roblox.com/catalog/ITEM_ID/item-name`. Use the ID of the item itself, not of a bundle that contains it.

## Example script

This kicks anyone who joins wearing a blocked item and tells them the reason.

1. In Roblox Studio, open the game settings and turn on **Allow HTTP Requests** under Security.
2. Add a **Script** (not a LocalScript) to **ServerScriptService**.
3. Paste in this code:

```luau
--!strict
-- hi guys
local HttpService = game:GetService("HttpService")
local Players = game:GetService("Players")

local LIST_URL = "https://itsbud.is-a.dev/api/v1/data.json"
local REFRESH_SECONDS = 600
local RETRY_SECONDS = 30
local AVATAR_ATTEMPTS = 3

-- [item ID] = reason. Stays nil until the list has loaded once.
local blockedItems: { [string]: string }? = nil

local function fetchList(): { [string]: string }?
	local ok, result = pcall(function()
		local data = HttpService:JSONDecode(HttpService:GetAsync(LIST_URL, true))
		assert(type(data.items) == "table", "the list has no items")
		return data.items
	end)
	if ok then
		return result
	end
	warn(`[Roblocker] Could not load the list: {result}`)
	return nil
end

local function getWornAssets(player: Player): { any }?
	for attempt = 1, AVATAR_ATTEMPTS do
		local ok, result = pcall(function()
			return Players:GetCharacterAppearanceInfoAsync(player.UserId)
		end)
		if ok then
			return result.assets
		end
		warn(`[Roblocker] Could not check {player.Name}'s avatar: {result}`)
		if attempt < AVATAR_ATTEMPTS then
			task.wait(2 ^ attempt)
		end
	end
	return nil
end

local function checkPlayer(player: Player)
	local assets = getWornAssets(player)
	local items = blockedItems
	if not assets or not items then
		return
	end

	for _, asset in assets do
		local reason = items[tostring(asset.id)]
		if reason then
			-- Roblox ignores kick messages over 500 bytes, so long reasons are cut short
			player:Kick(
				`You are wearing a blocked item ({asset.id}).\nReason: {string.sub(reason, 1, 300)}\nTake it off and rejoin.`
			)
			return
		end
	end
end

Players.PlayerAdded:Connect(checkPlayer)

while true do
	local items = fetchList()
	if items then
		local isFirstLoad = blockedItems == nil
		blockedItems = items
		if isFirstLoad then
			-- Players who joined before the list was ready
			for _, player in Players:GetPlayers() do
				task.spawn(checkPlayer, player)
			end
		end
	end
	task.wait(if items then REFRESH_SECONDS else RETRY_SECONDS)
end
```

### Good to know

- The list is downloaded again every 10 minutes. New items apply to players who join after that.
- It checks what a player is **wearing** on their Roblox avatar when they join, not everything they own or put on later in the game.
- If the list can't be reached, the script keeps using the last copy it loaded. If it has never loaded, nobody is kicked until it does.
- If Roblox's avatar service is down, players are let in instead of being kicked by mistake.

`./api/v1/create-session`

`Generate and returns session id`
```
{ id:<id:int> }
```

`./api/v1/get-session?id=<id>`

 `Parameter: id:int (mandatory)`

```
HTTP Code = 204 if session exists else 404
```

`./api/v1/ok`

```
{
}
```

`./api/v1/tcg/filters`
```
{
  "rarity": [
    { "name": "Common", "value": 1 },
    { "name": "Uncommon", "value": 2 },
    { "name": "Rare", "value": 3 },
    { "name": "Epic", "value": 4 },
    { "name": "Legendary", "value": 5 }
  ],
  "exclusive": [
    { "name": "Non-exclusive", "value": false },
    { "name": "Exclusive", "value": true }
  ]
}
```

`./api/v1/tcg/card?exclusive={boolean}&rarity={value:int}`

```
Parameters:
    exclusive:boolean (optional)
    rarity:int (optional)
```

```
{
    card_list: [
        {
            id: <id:int>
            name: <name:string>
            attack: <value:int>
            hit_points: <value:int>
            rarity: <value:int>
            exclusive: <value:boolean>
            image_url: <url:URL>
            description: <description:string>
        },
        ...
    ]
}
```

`./api/v1/tcg/card/{id}`

```
{
    id: <id:int>
    name: <name:string>
    attack: <value:int>
    hit_points: <value:int>
    rarity: <value:int>
    exclusive: <value:boolean>
    image_url: <url:URL>
    description: <description:string>
}
```

`./api/v1/tcg/fight?origin={id}&opponent={id}&origin_hp={value}&opponent_hp={value}`

```
Parameters:
    origin:int (mandatory)
    opponent:int (mandatory)
    origin_hp:int (mandatory)
    opponent_hp:int (mandatory)
```

```
{
    hit_points_origin: <value:int>
    hit_points_opponent: <value:int>
}
```
`./api/v1/ok`

```
{
}
```

`./api/v1/tcg/card/`

```
{
    card_list: [
        {
            id: <id:int>
            name: <name:string>
            attack: <value:int>
            hit_points: <value:int>
            rarity: <value:int>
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
    image_url: <url:URL>
    description: <description:string>
}
```

`./api/v1/tcg/fight?origin={id}&opponent={id}&origin_hp={value}&opponent_hp={value}`

```
{
    hit_points_origin: <value:int>
    hit_points_opponent: <value:int>
}
```
(module
  (func (export "height") (param $x i32) (param $z i32) (param $size i32) (param $seed i32) (result i32)
    i32.const 50
    local.get $x
    local.get $z
    i32.add
    local.get $seed
    i32.add
    i32.const 31
    i32.and
    i32.add
    local.get $z
    i32.const 4
    i32.shr_u
    i32.add
  )
)

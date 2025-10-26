const PREC = {
  assignment: -1,
  logical_or: 1,
  logical_and: 2,
  equality: 3,
  relational: 4,
  additive: 5,
  multiplicative: 6,
  unary: 7,
  call: 8,
  member: 9
};

module.exports = grammar({
  name: "wpp",

  extras: $ => [
    /\s/,
    $.comment
  ],

  word: $ => $.identifier,

  conflicts: $ => [
    [$.block, $.object_literal],
    [$.function_definition, $.primary_expression]
  ],

  supertypes: $ => [
    $.expression,
    $._statement
  ],

  rules: {
    source_file: $ => repeat($._statement),

    comment: $ => token(seq("//", /[^\n]*/)),

    _statement: $ => choice(
      $.empty_statement,
      $.block,
      $.variable_declaration,
      $.function_declaration,
      $.entity_declaration,
      $.alters_declaration,
      $.if_statement,
      $.while_statement,
      $.for_statement,
      $.switch_statement,
      $.return_statement,
      $.break_statement,
      $.continue_statement,
      $.try_statement,
      $.throw_statement,
      $.import_statement,
      $.export_statement,
      $.expression_statement
    ),

    empty_statement: $ => ";",

    block: $ => seq(
      "{",
      repeat($._statement),
      "}"
    ),

    variable_declaration: $ => seq(
      field("modifier", choice("let", "const")),
      field("name", $.identifier),
      optional(seq("=", field("value", $.expression))),
      ";"
    ),

    function_declaration: $ => seq(
      $.function_definition,
      optional(";")
    ),

    function_definition: $ => choice(
      seq(
        optional("async"),
        optional(choice("func", "funcy")),
        field("name", $.identifier),
        optional($.parameter_list),
        "=>",
        field("body", choice($.block, $.expression))
      ),
      seq(
        optional("async"),
        choice("func", "funcy"),
        field("name", $.identifier),
        optional($.parameter_list),
        field("body", $.block)
      )
    ),

    parameter_list: $ => seq(
      "(",
      commaSep($.parameter),
      ")"
    ),

    parameter: $ => field("name", $.identifier),

    entity_declaration: $ => seq(
      "entity",
      field("name", $.identifier),
      optional(seq(":", field("parent", $.identifier))),
      optional("disown"),
      field("body", $.entity_body)
    ),

    entity_body: $ => seq(
      "{",
      repeat(choice($.function_declaration, $.variable_declaration)),
      "}"
    ),

    alters_declaration: $ => seq(
      "alters",
      field("child", $.identifier),
      ":",
      field("ancestor", $.identifier),
      field("body", $.entity_body)
    ),

    if_statement: $ => seq(
      "if",
      "(",
      field("condition", $.expression),
      ")",
      field("consequence", $.block),
      optional($.else_clause)
    ),

    else_clause: $ => seq(
      "else",
      field("alternative", choice($.block, $.if_statement))
    ),

    while_statement: $ => seq(
      "while",
      "(",
      field("condition", $.expression),
      ")",
      field("body", $.block)
    ),

    for_statement: $ => seq(
      "for",
      "(",
      optional(choice($.for_variable_declaration, $.expression)),
      ";",
      optional($.expression),
      ";",
      optional($.expression),
      ")",
      field("body", $.block)
    ),

    for_variable_declaration: $ => seq(
      choice("let", "const"),
      field("name", $.identifier),
      optional(seq("=", field("value", $.expression)))
    ),

    switch_statement: $ => seq(
      "switch",
      "(",
      field("value", $.expression),
      ")",
      "{",
      repeat(choice($.switch_case, $.switch_default)),
      "}"
    ),

    switch_case: $ => seq(
      "case",
      field("pattern", $.expression),
      ":",
      repeat($._statement)
    ),

    switch_default: $ => seq(
      "default",
      ":",
      repeat($._statement)
    ),

    return_statement: $ => seq(
      "return",
      optional(field("value", $.expression)),
      ";"
    ),

    break_statement: $ => seq("break", ";"),

    continue_statement: $ => seq("continue", ";"),

    try_statement: $ => seq(
      "try",
      field("body", $.block),
      "catch",
      "(",
      field("parameter", $.identifier),
      ")",
      field("handler", $.block),
      optional(seq("finally", field("finally", $.block)))
    ),

    throw_statement: $ => seq(
      "throw",
      field("value", $.expression),
      ";"
    ),

    import_statement: $ => seq(
      "import",
      choice(
        $.string,
        seq("{", commaSep1($.identifier), optional(","), "}", optional(seq("from", $.string))),
        seq($.identifier, "from", $.string)
      ),
      ";"
    ),

    export_statement: $ => seq(
      "export",
      choice(
        seq("default", field("value", $.expression), ";"),
        seq("{", commaSep1($.identifier), optional(","), "}", optional(seq("from", $.string)), ";"),
        $.function_declaration,
        $.entity_declaration,
        $.alters_declaration,
        $.variable_declaration
      )
    ),

    expression_statement: $ => seq(
      $.expression,
      ";"
    ),

    expression: $ => choice(
      $.assignment_expression,
      $.await_expression,
      $.binary_expression,
      $.unary_expression,
      $.call_expression,
      $.member_expression,
      $.new_expression,
      $.primary_expression
    ),

    assignment_expression: $ => prec.right(PREC.assignment, seq(
      field("left", $.assignment_target),
      "=",
      field("right", $.expression)
    )),

    assignment_target: $ => choice(
      $.identifier,
      $.member_expression
    ),

    await_expression: $ => prec(PREC.unary, seq(
      "await",
      field("argument", $.expression)
    )),

    unary_expression: $ => prec(PREC.unary, seq(
      field("operator", choice("!", "+", "-")),
      field("argument", $.expression)
    )),

    binary_expression: $ => choice(
      prec.left(PREC.logical_or, seq($.expression, field("operator", choice("||", "??")), $.expression)),
      prec.left(PREC.logical_and, seq($.expression, "&&", $.expression)),
      prec.left(PREC.equality, seq($.expression, field("operator", choice("==", "!=")), $.expression)),
      prec.left(PREC.relational, seq($.expression, field("operator", choice("<", "<=", ">", ">=")), $.expression)),
      prec.left(PREC.additive, seq($.expression, field("operator", choice("+", "-")), $.expression)),
      prec.left(PREC.multiplicative, seq($.expression, field("operator", choice("*", "/", "%")), $.expression))
    ),

    call_expression: $ => prec.left(PREC.call, seq(
      field("function", $.expression),
      field("arguments", $.arguments)
    )),

    arguments: $ => seq(
      "(",
      commaSep($.expression),
      ")"
    ),

    member_expression: $ => prec.left(PREC.member, seq(
      field("object", $.expression),
      ".",
      field("property", $.identifier)
    )),

    new_expression: $ => prec.left(PREC.call, seq(
      "new",
      field("constructor", choice($.identifier, $.member_expression)),
      optional($.arguments)
    )),

    primary_expression: $ => choice(
      $.identifier,
      $.string,
      $.number,
      $.boolean,
      $.null,
      $.me_expression,
      $.parenthesized_expression,
      $.object_literal
    ),

    me_expression: $ => "me",

    parenthesized_expression: $ => seq(
      "(",
      $.expression,
      ")"
    ),

    object_literal: $ => seq(
      "{",
      commaSep($.object_property),
      "}"
    ),

    object_property: $ => seq(
      field("key", choice($.identifier, $.string)),
      ":",
      field("value", $.expression)
    ),

    string: $ => token(seq(
      '"',
      repeat(choice(
        /[^"\\]/,
        seq("\\", /./)
      )),
      '"'
    )),

    number: $ => token(seq(
      /\d+/,
      optional(seq(".", /\d+/)),
      optional(seq(/[iuf]/, /[A-Za-z0-9]*/))
    )),

    boolean: $ => choice("true", "false"),

    null: $ => "null",

    identifier: $ => token(prec(-1, seq(
      /[_\p{L}\p{Nl}\p{So}\p{Pc}]/u,
      repeat(/[_\p{L}\p{Nl}\p{So}\p{Mn}\p{Mc}\p{Nd}\p{Pc}\u{200C}\u{200D}]/u)
    )))
  }
});

function commaSep(rule) {
  return optional(commaSep1(rule));
}

function commaSep1(rule) {
  return seq(rule, repeat(seq(",", rule)));
}

module.exports = grammar({
  name: "wpp",

  extras: $ => [
    /\s/,
    $.comment
  ],

  conflicts: $ => [
    [$.for_statement, $.expression],
    [$.block, $.object_literal] // 🩹 resolve {} ambiguity
  ],

  rules: {
    source_file: $ => repeat(seq($._statement, optional(";"))),

    comment: $ => token(seq("//", /.*/)),

    _statement: $ => choice(
      $.variable_declaration,
      $.function_declaration,
      $.entity_declaration,
      $.alters_declaration,
      $.expression_statement,
      $.if_statement,
      $.while_statement,
      $.for_statement,
      $.block,
      $.return_statement,
      $.break_statement,
      $.continue_statement,
      $.try_catch_statement,
      $.throw_statement,
      $.import_statement
    ),

    variable_declaration: $ => seq(
      choice("let", "const"),
      field("name", $.identifier),
      "=",
      field("value", $.expression),
      ";"
    ),

    function_declaration: $ => seq(
  optional("async"),
  field("name", $.identifier),
  "=>",
  $.block
),


    entity_declaration: $ => seq(
  "entity",
  field("name", $.identifier),
  optional(seq(":", field("parent", $.identifier))),
  optional("disown"),
  "{",
  repeat(seq($.function_declaration, optional(";"))), // ← updated
  "}"
),

alters_declaration: $ => seq(
  "alters",
  field("child", $.identifier),
  ":",
  field("ancestor", $.identifier),
  "{",
  repeat(seq($.function_declaration, optional(";"))), // ← updated
  "}"
),


    return_statement: $ => seq("return", $.expression, ";"),
    break_statement: $ => seq("break", ";"),
    continue_statement: $ => seq("continue", ";"),

    import_statement: $ => seq("import", $.string, ";"),
    throw_statement: $ => seq("throw", $.expression, ";"),

    try_catch_statement: $ => seq(
      "try",
      $.block,
      "catch",
      "(",
      $.identifier,
      ")",
      $.block
    ),

    if_statement: $ => seq(
      "if",
      "(",
      $.expression,
      ")",
      $.block,
      optional(seq("else", $.block))
    ),

    while_statement: $ => seq(
      "while",
      "(",
      $.expression,
      ")",
      $.block
    ),

    for_statement: $ => seq(
  "for",
  "(",
  field("init", $.assignment_expression),
  ";",
  field("condition", $.expression),
  ";",
  field("update", $.assignment_expression),
  ")",
  field("body", $.block)
),


    block: $ => prec(1, seq("{", repeat($._statement), "}")), // ⬆ higher precedence

    expression_statement: $ => seq($.expression, ";"),

    expression: $ => choice(
      $.assignment_expression,
      $.string,
      $.number,
      $.boolean,
      $.null,
      $.identifier,
      $.binary_expression,
      $.unary_expression,
      $.call_expression,
      $.member_expression,
      $.object_literal,
      $.new_expression,
      $.me_expression,
      $.ancestor_call
    ),

    assignment_expression: $ => prec.right(1, seq(
      field("left", $.identifier),
      "=",
      field("right", $.expression)
    )),

    call_expression: $ => seq(
      field("callee", $.expression),
      "(",
      optional(seq($.expression, repeat(seq(",", $.expression)))),
      ")"
    ),

    member_expression: $ => seq(
      field("object", $.expression),
      ".",
      field("property", $.identifier)
    ),

    new_expression: $ => seq("new", $.identifier),
    me_expression: $ => "me",

    ancestor_call: $ => seq(
      "ancestor", ".", $.identifier,
      "(", optional(seq($.expression, repeat(seq(",", $.expression)))), ")"
    ),

    object_literal: $ => prec(0, seq(
      "{",
      optional(seq(
        $.object_property,
        repeat(seq(",", $.object_property))
      )),
      "}"
    )),

    object_property: $ => seq(
      field("key", $.identifier),
      ":",
      field("value", $.expression)
    ),

    binary_expression: $ => prec.left(1, seq(
      field("left", $.expression),
      field("operator", choice("==", "!=", ">", "<", ">=", "<=", "+", "-", "*", "/", "&&", "||", "??")),
      field("right", $.expression)
    )),

    unary_expression: $ => prec(2, seq(
      field("operator", "!"),
      field("operand", $.expression)
    )),

    string: $ => /"([^"\\]|\\.)*"/,
    number: $ => /\d+(\.\d+)?/,
    boolean: $ => choice("true", "false"),
    null: $ => "null",
    identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*/
  }
});

import XCTest
import SwiftTreeSitter
import TreeSitterWpp

final class TreeSitterWppTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_wpp())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading W++ grammar")
    }
}

package app.ostigt;

import org.springframework.boot.SpringApplication;

public class TestOstigtApiApplication {

	public static void main(String[] args) {
		SpringApplication.from(OstigtApiApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
